/*
 * GNOME Extension: Productivity & Health
 * Target: GNOME 45+ / GNOME 50 (ESM · Wayland · Fedora 44)
 *
 * Archivos del bundle:
 *   extension.ts  — lógica principal + UI del panel
 *   prefs.ts      — ventana de preferencias (Extension Manager)
 *   schemas/org.gnome.shell.extensions.productivity-health.gschema.xml
 */

// @ts-ignore
import Gio from 'gi://Gio';
// @ts-ignore
import GLib from 'gi://GLib';
// @ts-ignore
import St from 'gi://St';
// @ts-ignore
import Clutter from 'gi://Clutter';
// @ts-ignore
import { Extension, gettext as _ } from 'resource:///org/gnome/shell/extensions/extension.js';
// @ts-ignore
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
// @ts-ignore
import * as PanelMenu from 'resource:///org/gnome/shell/ui/panelMenu.js';
// @ts-ignore
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';

// ── GSettings schemas ──────────────────────────────────────────────────────────
const NL_SCHEMA  = 'org.gnome.settings-daemon.plugins.color';
const EXT_SCHEMA = 'org.gnome.shell.extensions.productivity-health';

// ── UI Strings ─────────────────────────────────────────────────────────────────
const UI_STRINGS: Record<string, Record<string, string>> = {
    es: {
        sectionTimer:      'TEMPORIZADOR',
        sectionPomodoro:   'POMODORO',
        sectionNightLight: 'LUZ NOCTURNA',
        sectionNotes:      'NOTAS',
        phaseIdle:         'Listo',
        phaseFocus:        'Concentracion — ciclo',
        phaseShortBreak:   'Descanso corto',
        phaseLongBreak:    'Descanso largo',
        btnStart:          'Iniciar',
        btnPause:          'Pausar',
        btnResume:         'Continuar',
        btnSkip:           'Saltar',
        btnResetCycle:     'Reset ciclo',
        btnResetTotal:     'Reset total del dia',
        labelFocus:        'Concentracion',
        labelShortBreak:   'Descanso corto',
        labelLongBreak:    'Descanso largo',
        labelCycles:       'Ciclos / pomodoro',
        labelPomosDay:     'Pomodoros / dia',
        labelDayTemp:      'Temp. dia',
        labelNightTemp:    'Temp. noche',
        labelNightStart:   'Inicio noche',
        labelNightEnd:     'Fin noche',
        notesEntry:        'Escribe y pulsa Enter...',
        notifFocusDone:    'finalizado',
        notifBreakShort:   'Descanso corto',
        notifBreakLong:    'Descanso largo',
        notifBreakDone:    'Descanso finalizado',
        notifPomoDone:     'Pomodoro completado',
        notifDayDone:      'Objetivo del dia alcanzado.',
        notifResetConfirm: 'Pulsa "Reset total del dia" de nuevo en los proximos 8 seg para confirmar.',
        notifResetDone:    'Contador del dia reiniciado.',
        barBreak:          'Descanso',
        todoInfo:
            'Estas notas no persisten entre sesiones.\n' +
            'Estan disenadas para el presente inmediato: la tarea que tienes delante ahora mismo.\n\n' +
            'Para notas persistentes, bases de conocimiento o enlaces entre ideas,\n' +
            'se recomienda Obsidian (obsidian.md).',
        healthInfo:
            'Estar sentado mas de 30 min seguidos aumenta el riesgo cardiovascular y de dolor lumbar.\n\n' +
            'Recomendaciones:\n' +
            '- Busca "movilidad en escritorio" o "desk stretches" en YouTube.\n' +
            '- Caminar 7-8.000 pasos/dia contrarresta gran parte del dano.\n' +
            '- Yoga, pilates o gimnasio 3x/semana marca una diferencia real.\n' +
            '- Usa cada descanso para levantarte, aunque sean 2 minutos.',
    },
    en: {
        sectionTimer:      'TIMER',
        sectionPomodoro:   'POMODORO',
        sectionNightLight: 'NIGHT LIGHT',
        sectionNotes:      'NOTES',
        phaseIdle:         'Ready',
        phaseFocus:        'Focus — cycle',
        phaseShortBreak:   'Short break',
        phaseLongBreak:    'Long break',
        btnStart:          'Start',
        btnPause:          'Pause',
        btnResume:         'Resume',
        btnSkip:           'Skip',
        btnResetCycle:     'Reset cycle',
        btnResetTotal:     'Reset today',
        labelFocus:        'Focus',
        labelShortBreak:   'Short break',
        labelLongBreak:    'Long break',
        labelCycles:       'Cycles / pomodoro',
        labelPomosDay:     'Pomodoros / day',
        labelDayTemp:      'Day temp.',
        labelNightTemp:    'Night temp.',
        labelNightStart:   'Night start',
        labelNightEnd:     'Night end',
        notesEntry:        'Type and press Enter...',
        notifFocusDone:    'completed',
        notifBreakShort:   'Short break',
        notifBreakLong:    'Long break',
        notifBreakDone:    'Break finished',
        notifPomoDone:     'Pomodoro complete',
        notifDayDone:      'Daily goal reached.',
        notifResetConfirm: 'Press "Reset today" again within 8 seconds to confirm.',
        notifResetDone:    "Today's counter reset.",
        barBreak:          'Break',
        todoInfo:
            'These notes do not persist between sessions.\n' +
            'They are designed for the immediate present: the task right in front of you.\n\n' +
            'For persistent notes, knowledge bases or linked ideas,\n' +
            'Obsidian is recommended (obsidian.md).',
        healthInfo:
            'Sitting for more than 30 consecutive minutes increases cardiovascular and lower back risks.\n\n' +
            'Tips:\n' +
            '- Search "desk stretches" or "mobility exercises" on YouTube.\n' +
            '- Walking 7-8,000 steps/day offsets most of the damage.\n' +
            '- Yoga, pilates or gym 3x/week makes a real difference.\n' +
            '- Use every break to stand up, even for 2 minutes.',
    },
    fr: {
        sectionTimer:      'MINUTEUR',
        sectionPomodoro:   'POMODORO',
        sectionNightLight: 'LUMIERE NOCTURNE',
        sectionNotes:      'NOTES',
        phaseIdle:         'Pret',
        phaseFocus:        'Concentration — cycle',
        phaseShortBreak:   'Pause courte',
        phaseLongBreak:    'Pause longue',
        btnStart:          'Demarrer',
        btnPause:          'Pause',
        btnResume:         'Reprendre',
        btnSkip:           'Passer',
        btnResetCycle:     'Reinitialiser cycle',
        btnResetTotal:     'Reinitialiser le jour',
        labelFocus:        'Concentration',
        labelShortBreak:   'Pause courte',
        labelLongBreak:    'Pause longue',
        labelCycles:       'Cycles / pomodoro',
        labelPomosDay:     'Pomodoros / jour',
        labelDayTemp:      'Temp. jour',
        labelNightTemp:    'Temp. nuit',
        labelNightStart:   'Debut nuit',
        labelNightEnd:     'Fin nuit',
        notesEntry:        'Ecris et appuie sur Entree...',
        notifFocusDone:    'termine',
        notifBreakShort:   'Pause courte',
        notifBreakLong:    'Pause longue',
        notifBreakDone:    'Pause terminee',
        notifPomoDone:     'Pomodoro termine',
        notifDayDone:      'Objectif du jour atteint.',
        notifResetConfirm: 'Appuie a nouveau sur "Reinitialiser le jour" dans les 8 prochaines secondes.',
        notifResetDone:    'Compteur du jour reinitialise.',
        barBreak:          'Pause',
        todoInfo:
            'Ces notes ne persistent pas entre les sessions.\n' +
            'Elles sont concues pour le present immediat.\n\n' +
            'Pour des notes persistantes, utilise Obsidian (obsidian.md).',
        healthInfo:
            'Rester assis plus de 30 min augmente les risques cardiovasculaires.\n\n' +
            'Conseils :\n' +
            '- Cherche "stretching au bureau" sur YouTube.\n' +
            '- 7 000-8 000 pas/jour compensent une grande partie des effets.\n' +
            '- Utilise chaque pause pour te lever.',
    },
    de: {
        sectionTimer:      'TIMER',
        sectionPomodoro:   'POMODORO',
        sectionNightLight: 'NACHTLICHT',
        sectionNotes:      'NOTIZEN',
        phaseIdle:         'Bereit',
        phaseFocus:        'Fokus — Zyklus',
        phaseShortBreak:   'Kurze Pause',
        phaseLongBreak:    'Lange Pause',
        btnStart:          'Starten',
        btnPause:          'Pausieren',
        btnResume:         'Fortsetzen',
        btnSkip:           'Uberspringen',
        btnResetCycle:     'Zyklus zurucksetzen',
        btnResetTotal:     'Tag zurucksetzen',
        labelFocus:        'Fokus',
        labelShortBreak:   'Kurze Pause',
        labelLongBreak:    'Lange Pause',
        labelCycles:       'Zyklen / Pomodoro',
        labelPomosDay:     'Pomodoros / Tag',
        labelDayTemp:      'Tagestemperatur',
        labelNightTemp:    'Nachttemperatur',
        labelNightStart:   'Nacht Beginn',
        labelNightEnd:     'Nacht Ende',
        notesEntry:        'Schreibe und drucke Enter...',
        notifFocusDone:    'abgeschlossen',
        notifBreakShort:   'Kurze Pause',
        notifBreakLong:    'Lange Pause',
        notifBreakDone:    'Pause beendet',
        notifPomoDone:     'Pomodoro abgeschlossen',
        notifDayDone:      'Tagesziel erreicht.',
        notifResetConfirm: 'Drucke "Tag zurucksetzen" erneut innerhalb von 8 Sekunden.',
        notifResetDone:    'Tageszahler zuruckgesetzt.',
        barBreak:          'Pause',
        todoInfo:
            'Diese Notizen bleiben nicht erhalten.\n' +
            'Fur dauerhafte Notizen empfehlen wir Obsidian (obsidian.md).',
        healthInfo:
            'Langer als 30 Minuten sitzen erhoht das Herz-Kreislauf-Risiko.\n\n' +
            'Tipps:\n' +
            '- Suche "Schreibtischubungen" auf YouTube.\n' +
            '- 7.000-8.000 Schritte/Tag helfen enorm.\n' +
            '- Nutze jede Pause zum Aufstehen.',
    },
    pt: {
        sectionTimer:      'TEMPORIZADOR',
        sectionPomodoro:   'POMODORO',
        sectionNightLight: 'LUZ NOTURNA',
        sectionNotes:      'NOTAS',
        phaseIdle:         'Pronto',
        phaseFocus:        'Concentracao — ciclo',
        phaseShortBreak:   'Pausa curta',
        phaseLongBreak:    'Pausa longa',
        btnStart:          'Iniciar',
        btnPause:          'Pausar',
        btnResume:         'Continuar',
        btnSkip:           'Pular',
        btnResetCycle:     'Reiniciar ciclo',
        btnResetTotal:     'Reiniciar o dia',
        labelFocus:        'Concentracao',
        labelShortBreak:   'Pausa curta',
        labelLongBreak:    'Pausa longa',
        labelCycles:       'Ciclos / pomodoro',
        labelPomosDay:     'Pomodoros / dia',
        labelDayTemp:      'Temp. dia',
        labelNightTemp:    'Temp. noite',
        labelNightStart:   'Inicio noite',
        labelNightEnd:     'Fim noite',
        notesEntry:        'Escreve e pressiona Enter...',
        notifFocusDone:    'concluido',
        notifBreakShort:   'Pausa curta',
        notifBreakLong:    'Pausa longa',
        notifBreakDone:    'Pausa concluida',
        notifPomoDone:     'Pomodoro concluido',
        notifDayDone:      'Meta do dia atingida.',
        notifResetConfirm: 'Pressiona "Reiniciar o dia" novamente nos proximos 8 segundos.',
        notifResetDone:    'Contador do dia reiniciado.',
        barBreak:          'Pausa',
        todoInfo:
            'Estas notas nao persistem entre sessoes.\n' +
            'Para notas persistentes, recomendamos o Obsidian (obsidian.md).',
        healthInfo:
            'Ficar sentado mais de 30 min aumenta o risco cardiovascular.\n\n' +
            'Dicas:\n' +
            '- Procura "exercicios na mesa" no YouTube.\n' +
            '- 7-8.000 passos/dia compensam muito.\n' +
            '- Usa cada pausa para te levantares.',
    },
    it: {
        sectionTimer:      'TIMER',
        sectionPomodoro:   'POMODORO',
        sectionNightLight: 'LUCE NOTTURNA',
        sectionNotes:      'NOTE',
        phaseIdle:         'Pronto',
        phaseFocus:        'Concentrazione — ciclo',
        phaseShortBreak:   'Pausa breve',
        phaseLongBreak:    'Pausa lunga',
        btnStart:          'Avvia',
        btnPause:          'Pausa',
        btnResume:         'Riprendi',
        btnSkip:           'Salta',
        btnResetCycle:     'Reset ciclo',
        btnResetTotal:     'Reset giornata',
        labelFocus:        'Concentrazione',
        labelShortBreak:   'Pausa breve',
        labelLongBreak:    'Pausa lunga',
        labelCycles:       'Cicli / pomodoro',
        labelPomosDay:     'Pomodori / giorno',
        labelDayTemp:      'Temp. giorno',
        labelNightTemp:    'Temp. notte',
        labelNightStart:   'Inizio notte',
        labelNightEnd:     'Fine notte',
        notesEntry:        'Scrivi e premi Invio...',
        notifFocusDone:    'completato',
        notifBreakShort:   'Pausa breve',
        notifBreakLong:    'Pausa lunga',
        notifBreakDone:    'Pausa terminata',
        notifPomoDone:     'Pomodoro completato',
        notifDayDone:      'Obiettivo giornaliero raggiunto.',
        notifResetConfirm: 'Premi "Reset giornata" di nuovo entro 8 secondi.',
        notifResetDone:    'Contatore giornaliero azzerato.',
        barBreak:          'Pausa',
        todoInfo:
            'Queste note non persistono tra le sessioni.\n' +
            'Per note persistenti, consigliamo Obsidian (obsidian.md).',
        healthInfo:
            'Stare seduti piu di 30 min aumenta i rischi cardiovascolari.\n\n' +
            'Consigli:\n' +
            '- Cerca "esercizi alla scrivania" su YouTube.\n' +
            '- 7-8.000 passi/giorno aiutano molto.\n' +
            '- Usa ogni pausa per alzarti.',
    },
    ca: {
        sectionTimer:      'TEMPORITZADOR',
        sectionPomodoro:   'POMODORO',
        sectionNightLight: 'LLUM NOCTURNA',
        sectionNotes:      'NOTES',
        phaseIdle:         'Llest',
        phaseFocus:        'Concentracio — cicle',
        phaseShortBreak:   'Descans curt',
        phaseLongBreak:    'Descans llarg',
        btnStart:          'Iniciar',
        btnPause:          'Pausar',
        btnResume:         'Continuar',
        btnSkip:           'Saltar',
        btnResetCycle:     'Reset cicle',
        btnResetTotal:     'Reset del dia',
        labelFocus:        'Concentracio',
        labelShortBreak:   'Descans curt',
        labelLongBreak:    'Descans llarg',
        labelCycles:       'Cicles / pomodoro',
        labelPomosDay:     'Pomodoros / dia',
        labelDayTemp:      'Temp. dia',
        labelNightTemp:    'Temp. nit',
        labelNightStart:   'Inici nit',
        labelNightEnd:     'Fi nit',
        notesEntry:        'Escriu i prem Enter...',
        notifFocusDone:    'finalitzat',
        notifBreakShort:   'Descans curt',
        notifBreakLong:    'Descans llarg',
        notifBreakDone:    'Descans finalitzat',
        notifPomoDone:     'Pomodoro completat',
        notifDayDone:      'Objectiu del dia assolit.',
        notifResetConfirm: 'Prem "Reset del dia" de nou en els propers 8 seg.',
        notifResetDone:    'Comptador del dia reiniciat.',
        barBreak:          'Descans',
        todoInfo:
            'Aquestes notes no persisteixen entre sessions.\n' +
            'Per a notes persistents, recomanem Obsidian (obsidian.md).',
        healthInfo:
            'Estar assegut mes de 30 min augmenta el risc cardiovascular.\n\n' +
            'Recomanacions:\n' +
            "- Cerca \"exercicis a l'escriptori\" a YouTube.\n" +
            '- 7-8.000 passos/dia compensen molt.\n' +
            '- Usa cada descans per aixecar-te.',
    },
};

// ── Tipos internos ─────────────────────────────────────────────────────────────

interface PomodoroConfig {
    focusMins: number;
    shortBreakMins: number;
    longBreakMins: number;
    cyclesPerPomodoro: number;
    pomodorosPerDay: number;
}

interface NightLightConfig {
    defaultTempK: number;   // temperatura durante el día
    nightTempK: number;     // temperatura durante la noche
    nightStartHour: number;
    nightEndHour: number;
}

type Phase = 'idle' | 'focus' | 'short-break' | 'long-break';

interface TimerState {
    phase: Phase;
    cycleIndex: number;        // 0-based dentro del pomodoro actual
    pomodorosCompleted: number;
    timeLeft: number;          // segundos
    running: boolean;
}

// ── Helpers ────────────────────────────────────────────────────────────────────

function fmtTime(secs: number): string {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

function clamp(v: number, lo: number, hi: number): number {
    return Math.max(lo, Math.min(hi, v));
}

// ── Extensión principal ────────────────────────────────────────────────────────

export default class ProductivityHealthExtension extends Extension {

    // GSettings
    private _nlSettings?: Gio.Settings;
    private _extSettings?: Gio.Settings;
    private _s: Record<string, string> = UI_STRINGS['es'];

    // GLib timeouts
    private _timerTimeout: number | null = null;
    private _nightLightTimeout: number | null = null;

    // Configuración (valores por defecto; se sincronizan con _extSettings)
    private _pomo: PomodoroConfig = {
        focusMins: 30,
        shortBreakMins: 10,
        longBreakMins: 15,
        cyclesPerPomodoro: 3,
        pomodorosPerDay: 3,
    };

    private _nl: NightLightConfig = {
        defaultTempK: 5000,
        nightTempK: 2700,
        nightStartHour: 21,
        nightEndHour: 6,
    };

    // Estado del temporizador
    private _state: TimerState = {
        phase: 'idle',
        cycleIndex: 0,
        pomodorosCompleted: 0,
        timeLeft: 0,
        running: false,
    };

    // UI — panel
    private _indicator: any | null = null;
    private _panelLbl?: St.Label;

    // UI — temporizador
    private _timerLbl?: St.Label;
    private _phaseLbl?: St.Label;
    private _progressLbl?: St.Label;
    private _startStopBtn?: St.Button;

    // UI — config pomodoro
    private _focusLbl?: St.Label;
    private _shortBreakLbl?: St.Label;
    private _longBreakLbl?: St.Label;
    private _cyclesLbl?: St.Label;
    private _pomoDayLbl?: St.Label;

    // UI — config luz
    private _dayTempLbl?: St.Label;
    private _nightTempLbl?: St.Label;
    private _startHourLbl?: St.Label;
    private _endHourLbl?: St.Label;

    // UI — to-do
    private _todoEntry?: St.Entry;
    private _todoContainer?: St.BoxLayout;

    // ── Ciclo de vida ──────────────────────────────────────────────────────────

    enable() {
        this._nlSettings  = new Gio.Settings({ schema_id: NL_SCHEMA });
        // @ts-ignore
        this._extSettings = this.getSettings(EXT_SCHEMA);

        this._loadExtSettings();
        this._state.timeLeft = this._pomo.focusMins * 60;

        this._buildInterface();
        this._startNightLightLoop();
    }

    disable() {
        this._clearTimerTimeout();
        if (this._nightLightTimeout) {
            GLib.Source.remove(this._nightLightTimeout);
            this._nightLightTimeout = null;
        }
        this._indicator?.destroy();
        this._indicator = null;
    }

    // ── Preferencias persistentes ──────────────────────────────────────────────

    private _loadExtSettings() {
        if (!this._extSettings) return;
        const s = this._extSettings;

        this._pomo.focusMins          = s.get_int('focus-mins');
        this._pomo.shortBreakMins     = s.get_int('short-break-mins');
        this._pomo.longBreakMins      = s.get_int('long-break-mins');
        this._pomo.cyclesPerPomodoro  = s.get_int('cycles-per-pomodoro');
        this._pomo.pomodorosPerDay    = s.get_int('pomodoros-per-day');

        this._nl.defaultTempK   = s.get_int('day-temp-k');
        this._nl.nightTempK     = s.get_int('night-temp-k');
        this._nl.nightStartHour = s.get_int('night-start-hour');
        this._nl.nightEndHour   = s.get_int('night-end-hour');
    }

    private _saveExtSettings() {
        if (!this._extSettings) return;
        const s = this._extSettings;

        s.set_int('focus-mins',          this._pomo.focusMins);
        s.set_int('short-break-mins',    this._pomo.shortBreakMins);
        s.set_int('long-break-mins',     this._pomo.longBreakMins);
        s.set_int('cycles-per-pomodoro', this._pomo.cyclesPerPomodoro);
        s.set_int('pomodoros-per-day',   this._pomo.pomodorosPerDay);

        s.set_int('day-temp-k',      this._nl.defaultTempK);
        s.set_int('night-temp-k',    this._nl.nightTempK);
        s.set_int('night-start-hour', this._nl.nightStartHour);
        s.set_int('night-end-hour',   this._nl.nightEndHour);
    }

    /** Leer la preferencia "mostrar tiempo en barra durante descanso" */
    private _showBreakTime(): boolean {
        return this._extSettings?.get_boolean('show-break-time-in-bar') ?? false;
    }

    // ── Luz nocturna ──────────────────────────────────────────────────────────

    private _startNightLightLoop() {
        this._applyNightLight();
        this._nightLightTimeout = GLib.timeout_add_seconds(
            GLib.PRIORITY_DEFAULT, 60,
            () => { this._applyNightLight(); return GLib.SOURCE_CONTINUE; }
        );
    }

    private _applyNightLight() {
        if (!this._nlSettings?.get_boolean('night-light-enabled')) return;
        const h = new Date().getHours();
        const { nightStartHour, nightEndHour, nightTempK, defaultTempK } = this._nl;
        const isNight = nightStartHour > nightEndHour
            ? (h >= nightStartHour || h < nightEndHour)
            : (h >= nightStartHour && h < nightEndHour);
        const k = clamp(isNight ? nightTempK : defaultTempK, 1000, 6500);
        this._nlSettings.set_uint('night-light-temperature', k);
    }

    // ── Construcción de la interfaz ───────────────────────────────────────────

    private _buildInterface() {
        this._indicator = new PanelMenu.Button(0.0, 'ProductivityHealth', false);

        // Panel: tomate (caracter unicode) + label compacto
        const panelBox = new St.BoxLayout({ style: 'spacing: 5px;' });
        // U+1F345 renderiza en muchas fuentes de sistema como tomate monocromo;
        // si el tema no lo incluye en blanco, se puede cambiar por un simple "P"
        const tomatoLbl = new St.Label({
            text: '\u25CF',          // circulo relleno monocromatico
            style: 'font-size: 1.1em;',
            y_align: Clutter.ActorAlign.CENTER,
        });
        this._panelLbl = new St.Label({
            text: this._panelText(),
            style: 'font-size: 0.85em;',
            y_align: Clutter.ActorAlign.CENTER,
        });
        panelBox.add_child(tomatoLbl);
        panelBox.add_child(this._panelLbl);
        this._indicator.add_child(panelBox);

        // Contenedor raíz del menú
        const root = new St.BoxLayout({ vertical: true, style: 'padding: 10px; min-width: 310px;' });

        // ── Bloque: Temporizador ───────────────────────────────────────────
        root.add_child(this._sectionTitle('TEMPORIZADOR'));

        this._phaseLbl = new St.Label({
            text: this._phaseText(),
            style: 'font-size: 0.8em; color: #999; margin-bottom: 2px;'
        });
        root.add_child(this._phaseLbl);

        this._timerLbl = new St.Label({
            text: fmtTime(this._state.timeLeft),
            style: 'font-size: 3em; font-weight: bold; font-family: monospace;'
        });
        root.add_child(this._timerLbl);

        this._progressLbl = new St.Label({
            text: this._progressText(),
            style: 'font-size: 0.78em; color: #888; margin-bottom: 8px;'
        });
        root.add_child(this._progressLbl);

        // Botones de control
        const ctrlRow = new St.BoxLayout({ style: 'spacing: 6px; margin-bottom: 2px;' });

        this._startStopBtn = new St.Button({ label: 'Iniciar', style_class: 'button', x_expand: true });
        this._startStopBtn.connect('clicked', () => this._toggleTimer());
        ctrlRow.add_child(this._startStopBtn);

        const skipBtn = new St.Button({ label: 'Saltar', style_class: 'button' });
        skipBtn.connect('clicked', () => this._skipPhase());
        ctrlRow.add_child(skipBtn);

        const resetBtn = new St.Button({ label: 'Reset ciclo', style_class: 'button' });
        resetBtn.connect('clicked', () => this._resetCycle());
        ctrlRow.add_child(resetBtn);

        root.add_child(ctrlRow);

        // Reset total con verificacion
        const resetTotalBtn = new St.Button({
            label: 'Reset total del dia',
            style_class: 'button',
            style: 'margin-top: 2px;',
            x_expand: true,
        });
        resetTotalBtn.connect('clicked', () => this._confirmResetTotal());
        root.add_child(resetTotalBtn);

        root.add_child(this._separator());

        // ── Bloque: Config pomodoro ────────────────────────────────────────
        root.add_child(this._sectionTitle('POMODORO'));

        const pomoGrid = new St.BoxLayout({ vertical: true, style: 'spacing: 3px;' });

        this._focusLbl      = new St.Label({ text: `${this._pomo.focusMins} min` });
        this._shortBreakLbl = new St.Label({ text: `${this._pomo.shortBreakMins} min` });
        this._longBreakLbl  = new St.Label({ text: `${this._pomo.longBreakMins} min` });
        this._cyclesLbl     = new St.Label({ text: `${this._pomo.cyclesPerPomodoro}` });
        this._pomoDayLbl    = new St.Label({ text: `${this._pomo.pomodorosPerDay}` });

        pomoGrid.add_child(this._cfgRow('Concentracion', this._focusLbl,
            () => this._changePomo('focusMins', -5), () => this._changePomo('focusMins', +5)));
        pomoGrid.add_child(this._cfgRow('Descanso corto', this._shortBreakLbl,
            () => this._changePomo('shortBreakMins', -1), () => this._changePomo('shortBreakMins', +1)));

        // Fila descanso corto + boton (i) sedentarismo
        const healthInfoBtn = new St.Button({ label: '(i)', style_class: 'button', style: 'padding: 0 7px; font-size: 0.82em;' });
        healthInfoBtn.connect('clicked', () => this._showHealthInfo());

        const shortRow = pomoGrid.get_last_child() as St.BoxLayout | null;
        shortRow?.add_child(healthInfoBtn);

        pomoGrid.add_child(this._cfgRow('Descanso largo', this._longBreakLbl,
            () => this._changePomo('longBreakMins', -1), () => this._changePomo('longBreakMins', +1)));
        pomoGrid.add_child(this._cfgRow('Ciclos / pomodoro', this._cyclesLbl,
            () => this._changePomo('cyclesPerPomodoro', -1), () => this._changePomo('cyclesPerPomodoro', +1)));
        pomoGrid.add_child(this._cfgRow('Pomodoros / dia', this._pomoDayLbl,
            () => this._changePomo('pomodorosPerDay', -1), () => this._changePomo('pomodorosPerDay', +1)));

        root.add_child(pomoGrid);
        root.add_child(this._separator());

        // ── Bloque: Luz nocturna ───────────────────────────────────────────
        root.add_child(this._sectionTitle('LUZ NOCTURNA'));

        const nlGrid = new St.BoxLayout({ vertical: true, style: 'spacing: 3px;' });

        this._dayTempLbl   = new St.Label({ text: `${this._nl.defaultTempK} K` });
        this._nightTempLbl = new St.Label({ text: `${this._nl.nightTempK} K` });
        this._startHourLbl = new St.Label({ text: `${this._nl.nightStartHour}:00` });
        this._endHourLbl   = new St.Label({ text: `${this._nl.nightEndHour}:00` });

        nlGrid.add_child(this._cfgRow('Temp. dia', this._dayTempLbl,
            () => this._changeNL('defaultTempK', -100), () => this._changeNL('defaultTempK', +100)));
        nlGrid.add_child(this._cfgRow('Temp. noche', this._nightTempLbl,
            () => this._changeNL('nightTempK', -100), () => this._changeNL('nightTempK', +100)));
        nlGrid.add_child(this._cfgRow('Inicio noche', this._startHourLbl,
            () => this._changeNL('nightStartHour', -1), () => this._changeNL('nightStartHour', +1)));
        nlGrid.add_child(this._cfgRow('Fin noche', this._endHourLbl,
            () => this._changeNL('nightEndHour', -1), () => this._changeNL('nightEndHour', +1)));

        root.add_child(nlGrid);
        root.add_child(this._separator());

        // ── Bloque: To-Do ──────────────────────────────────────────────────
        const todoHeader = new St.BoxLayout({ style: 'spacing: 6px;' });
        todoHeader.add_child(this._sectionTitle('NOTAS'));

        const todoInfoBtn = new St.Button({ label: '(i)', style_class: 'button', style: 'padding: 0 7px; font-size: 0.82em;' });
        todoInfoBtn.connect('clicked', () => Main.notify(
            'Notas temporales',
            'Estas notas no persisten entre sesiones. Estan disenadas para el ' +
            'presente inmediato: la tarea que tienes delante ahora mismo.\n\n' +
            'Para notas persistentes, bases de conocimiento o enlaces entre ideas, ' +
            'se recomienda Obsidian (obsidian.md).'
        ));
        todoHeader.add_child(todoInfoBtn);
        root.add_child(todoHeader);

        this._todoEntry = new St.Entry({
            hint_text: 'Escribe y pulsa Enter...',
            can_focus: true,
            x_expand: true,
            style: 'margin-bottom: 4px;',
        });
        this._todoEntry.clutter_text.connect('activate', (t: any) => this._addTask(t.get_text()));
        root.add_child(this._todoEntry);

        this._todoContainer = new St.BoxLayout({ vertical: true, style: 'spacing: 3px;' });
        root.add_child(this._todoContainer);

        // Montar todo
        const section = new PopupMenu.PopupBaseMenuItem({ reactive: false });
        section.add_child(root);
        this._indicator.menu.addMenuItem(section);
        Main.panel.addToStatusArea('productivity-health', this._indicator);
    }

    // ── Widgets auxiliares ────────────────────────────────────────────────────

    private _sectionTitle(text: string): St.Label {
        return new St.Label({
            text,
            style: 'font-size: 0.72em; letter-spacing: 1.5px; color: #888; margin-top: 6px; margin-bottom: 3px;'
        });
    }

    private _separator(): St.Widget {
        return new St.Widget({
            style: 'background: rgba(255,255,255,0.08); height: 1px; margin: 8px 0;'
        });
    }

    private _cfgRow(
        label: string,
        valueLbl: St.Label,
        onMinus: () => void,
        onPlus: () => void,
    ): St.BoxLayout {
        const row = new St.BoxLayout({ style: 'spacing: 5px;' });

        row.add_child(new St.Label({
            text: label,
            x_expand: true,
            y_align: Clutter.ActorAlign.CENTER,
            style: 'font-size: 0.88em;',
        }));

        const minus = new St.Button({ label: '-', style_class: 'button', style: 'padding: 0 9px;' });
        minus.connect('clicked', onMinus);

        valueLbl.set_style('min-width: 62px; text-align: center; font-size: 0.88em; font-weight: bold;');
        valueLbl.set_y_align(Clutter.ActorAlign.CENTER);

        const plus = new St.Button({ label: '+', style_class: 'button', style: 'padding: 0 9px;' });
        plus.connect('clicked', onPlus);

        row.add_child(minus);
        row.add_child(valueLbl);
        row.add_child(plus);
        return row;
    }

    // ── Lógica del temporizador ────────────────────────────────────────────────

    private _toggleTimer() {
        this._state.running ? this._pause() : this._resume();
    }

    private _pause() {
        this._state.running = false;
        this._clearTimerTimeout();
        this._startStopBtn?.set_label('Continuar');
    }

    private _resume() {
        if (this._state.phase === 'idle') {
            this._state.phase    = 'focus';
            this._state.timeLeft = this._pomo.focusMins * 60;
        }
        this._state.running = true;
        this._startStopBtn?.set_label('Pausar');
        this._clearTimerTimeout();
        this._tick();
    }

    private _tick() {
        this._timerTimeout = GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, 1, () => {
            if (!this._state.running) return GLib.SOURCE_REMOVE;
            this._state.timeLeft--;
            if (this._state.timeLeft <= 0) {
                this._advancePhase();
                return GLib.SOURCE_REMOVE;
            }
            this._refreshTimerUI();
            this._updatePanelLbl();
            return GLib.SOURCE_CONTINUE;
        });
    }

    private _advancePhase() {
        const { focusMins, shortBreakMins, longBreakMins, cyclesPerPomodoro, pomodorosPerDay } = this._pomo;

        if (this._state.phase === 'focus') {
            const nextCycle = this._state.cycleIndex + 1;
            const lastCycle = nextCycle >= cyclesPerPomodoro;

            if (lastCycle) {
                this._state.pomodorosCompleted++;
                this._state.cycleIndex = 0;
                this._state.phase      = 'long-break';
                this._state.timeLeft   = longBreakMins * 60;

                const allDone = this._state.pomodorosCompleted >= pomodorosPerDay;
                Main.notify(
                    'Pomodoro completado',
                    `${this._state.pomodorosCompleted}/${pomodorosPerDay} pomodoros hoy.` +
                    (allDone ? ' Objetivo del dia alcanzado.' : ` Descanso largo: ${longBreakMins} min.`)
                );
            } else {
                this._state.cycleIndex++;
                this._state.phase    = 'short-break';
                this._state.timeLeft = shortBreakMins * 60;
                Main.notify(
                    `Ciclo de concentracion ${this._state.cycleIndex}/${cyclesPerPomodoro} finalizado`,
                    `Descanso corto: ${shortBreakMins} min.`
                );
            }

        } else {
            // Fin de descanso -> siguiente ciclo
            this._state.phase    = 'focus';
            this._state.timeLeft = focusMins * 60;
            Main.notify(
                'Descanso finalizado',
                `Ciclo ${this._state.cycleIndex + 1}/${cyclesPerPomodoro}.`
            );
        }

        this._refreshTimerUI();
        this._updatePanelLbl();
        if (this._state.running) this._tick();
    }

    private _skipPhase() {
        this._clearTimerTimeout();
        this._state.timeLeft = 0;
        this._advancePhase();
    }

    /** Reset solo del ciclo actual (mantiene contador de pomodoros del día) */
    private _resetCycle() {
        this._clearTimerTimeout();
        this._state.phase    = 'idle';
        this._state.timeLeft = this._pomo.focusMins * 60;
        this._state.running  = false;
        this._refreshTimerUI();
        this._startStopBtn?.set_label('Iniciar');
        this._updatePanelLbl();
    }

    /** Reset total: pregunta de verificación antes de borrar todo */
    private _confirmResetTotal() {
        // Cerramos el menú para poder mostrar el diálogo de confirmación limpiamente
        this._indicator?.menu.close();

        // Usamos una notificacion con mensaje claro como "diálogo" (GNOME Shell
        // no expone diálogos modales desde extensiones sin libadwaita en prefs).
        // El usuario debe pulsar "Reset total" una segunda vez dentro de 8 seg.
        if (this._pendingReset) {
            // Segunda pulsación: confirmar
            this._pendingReset = false;
            if (this._pendingResetTimeout) {
                GLib.Source.remove(this._pendingResetTimeout);
                this._pendingResetTimeout = null;
            }
            this._doResetTotal();
        } else {
            // Primera pulsación: armar confirmación
            this._pendingReset = true;
            Main.notify(
                'Confirmar reset total',
                'Pulsa "Reset total del dia" de nuevo en los proximos 8 segundos para confirmar.\n' +
                'Se perdera el progreso del dia completo.'
            );
            this._pendingResetTimeout = GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, 8, () => {
                this._pendingReset = false;
                this._pendingResetTimeout = null;
                return GLib.SOURCE_REMOVE;
            });
        }
    }

    // Campos temporales para la confirmación de reset
    private _pendingReset: boolean = false;
    private _pendingResetTimeout: number | null = null;

    private _doResetTotal() {
        this._clearTimerTimeout();
        this._state = {
            phase: 'idle',
            cycleIndex: 0,
            pomodorosCompleted: 0,
            timeLeft: this._pomo.focusMins * 60,
            running: false,
        };
        this._refreshTimerUI();
        this._startStopBtn?.set_label('Iniciar');
        this._updatePanelLbl();
        Main.notify('Reset total', 'Contador del dia reiniciado.');
    }

    private _clearTimerTimeout() {
        if (this._timerTimeout) {
            GLib.Source.remove(this._timerTimeout);
            this._timerTimeout = null;
        }
    }

    // ── Actualización de UI ────────────────────────────────────────────────────

    private _refreshTimerUI() {
        this._timerLbl?.set_text(fmtTime(this._state.timeLeft));
        this._phaseLbl?.set_text(this._phaseText());
        this._progressLbl?.set_text(this._progressText());
    }

    private _phaseText(): string {
        const { phase, cycleIndex } = this._state;
        const total = this._pomo.cyclesPerPomodoro;
        switch (phase) {
            case 'focus':       return `Concentracion — ciclo ${cycleIndex + 1}/${total}`;
            case 'short-break': return `Descanso corto`;
            case 'long-break':  return `Descanso largo`;
            default:            return 'Listo';
        }
    }

    private _progressText(): string {
        const { pomodorosCompleted } = this._state;
        const total = this._pomo.pomodorosPerDay;
        const bar = Array.from({ length: total }, (_, i) =>
            i < pomodorosCompleted ? '[x]' : '[ ]'
        ).join(' ');
        return `${pomodorosCompleted}/${total}  ${bar}`;
    }

    private _panelText(): string {
        const { phase, pomodorosCompleted, cycleIndex, timeLeft, running } = this._state;
        const total = this._pomo.pomodorosPerDay;
        const cycles = this._pomo.cyclesPerPomodoro;

        if (phase === 'focus') {
            return `${fmtTime(timeLeft)}  ${cycleIndex + 1}/${cycles}`;
        }
        if (phase === 'short-break' || phase === 'long-break') {
            return this._showBreakTime()
                ? `${fmtTime(timeLeft)}  ${pomodorosCompleted}/${total}`
                : `Descanso  ${pomodorosCompleted}/${total}`;
        }
        return `${pomodorosCompleted}/${total}`;
    }

    private _updatePanelLbl() {
        this._panelLbl?.set_text(this._panelText());
    }

    // ── Información de salud ───────────────────────────────────────────────────

    private _showHealthInfo() {
        Main.notify(
            'Sedentarismo y trabajo en escritorio',
            'Estar sentado mas de 30 min seguidos aumenta el riesgo cardiovascular ' +
            'y de dolor lumbar, independientemente de si haces ejercicio.\n\n' +
            'Recomendaciones:\n' +
            '- Busca "movilidad en escritorio" o "desk stretches" en YouTube.\n' +
            '- Caminar 7-8.000 pasos/dia contrarresta gran parte del dano.\n' +
            '- Yoga, pilates o gimnasio 3 veces/semana marca una diferencia real.\n' +
            '- Usa cada descanso para levantarte, aunque sea 2 minutos.'
        );
    }

    // ── Cambios de configuración ───────────────────────────────────────────────

    private _changePomo(key: keyof PomodoroConfig, delta: number) {
        const limits: Record<keyof PomodoroConfig, [number, number]> = {
            focusMins:         [5, 120],
            shortBreakMins:    [1, 30],
            longBreakMins:     [5, 60],
            cyclesPerPomodoro: [1, 8],
            pomodorosPerDay:   [1, 12],
        };
        const [lo, hi] = limits[key];
        (this._pomo as any)[key] = clamp((this._pomo as any)[key] + delta, lo, hi);

        this._focusLbl?.set_text(`${this._pomo.focusMins} min`);
        this._shortBreakLbl?.set_text(`${this._pomo.shortBreakMins} min`);
        this._longBreakLbl?.set_text(`${this._pomo.longBreakMins} min`);
        this._cyclesLbl?.set_text(`${this._pomo.cyclesPerPomodoro}`);
        this._pomoDayLbl?.set_text(`${this._pomo.pomodorosPerDay}`);

        if (!this._state.running && this._state.phase === 'idle') {
            this._state.timeLeft = this._pomo.focusMins * 60;
            this._refreshTimerUI();
        }
        this._saveExtSettings();
        this._updatePanelLbl();
    }

    private _changeNL(key: keyof NightLightConfig, delta: number) {
        const limits: Record<keyof NightLightConfig, [number, number]> = {
            defaultTempK:   [2000, 6500],
            nightTempK:     [1000, 5000],
            nightStartHour: [0, 23],
            nightEndHour:   [0, 23],
        };
        const [lo, hi] = limits[key];
        (this._nl as any)[key] = clamp((this._nl as any)[key] + delta, lo, hi);

        this._dayTempLbl?.set_text(`${this._nl.defaultTempK} K`);
        this._nightTempLbl?.set_text(`${this._nl.nightTempK} K`);
        this._startHourLbl?.set_text(`${this._nl.nightStartHour}:00`);
        this._endHourLbl?.set_text(`${this._nl.nightEndHour}:00`);

        this._applyNightLight();
        this._saveExtSettings();
    }

    // ── To-Do ─────────────────────────────────────────────────────────────────

    private _addTask(text: string) {
        if (!text?.trim() || !this._todoContainer) return;

        const item = new St.BoxLayout({
            style: 'padding: 5px 7px; background: rgba(255,255,255,0.05); border-radius: 5px; spacing: 5px;'
        });

        let done = false;
        const chk = new St.Button({ label: '[ ]', style_class: 'button', style: 'padding: 0 5px; font-family: monospace; font-size: 0.85em;' });
        const lbl = new St.Label({ text: text.trim(), x_expand: true, y_align: Clutter.ActorAlign.CENTER, style: 'font-size: 0.88em;' });

        chk.connect('clicked', () => {
            done = !done;
            chk.set_label(done ? '[x]' : '[ ]');
            lbl.set_style(done ? 'text-decoration: line-through; color: #777; font-size: 0.88em;' : 'font-size: 0.88em;');
        });

        const del = new St.Button({ label: 'x', style_class: 'button', style: 'padding: 0 6px; font-size: 0.82em;' });
        del.connect('clicked', () => item.destroy());

        item.add_child(chk);
        item.add_child(lbl);
        item.add_child(del);
        this._todoContainer.add_child(item);
        this._todoEntry?.set_text('');
    }
}