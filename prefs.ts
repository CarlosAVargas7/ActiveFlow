/*
 * prefs.ts — Ventana de preferencias (Extension Manager / GNOME 45+)
 *
 * Filosofia: la config cotidiana (duracion de ciclos, luz, etc.) vive en
 * el menu del panel. Aqui solo estan las opciones que no se tocan a diario:
 *   - Idioma de la interfaz del panel
 *   - Comportamiento de la barra (tiempo en descanso si/no)
 *   - Acerca de + restablecer todo
 */

// @ts-ignore
import Adw from 'gi://Adw';
// @ts-ignore
import Gtk from 'gi://Gtk';
// @ts-ignore
import Gio from 'gi://Gio';
// @ts-ignore
import {ExtensionPreferences} from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

const EXT_SCHEMA = 'org.gnome.shell.extensions.productivity-health';

// Idiomas disponibles: [codigo_BCP47, etiqueta_visible]
const LANGUAGES: [string, string][] = [
    ['es', 'Español'],
    ['en', 'English'],
    ['fr', 'Français'],
    ['de', 'Deutsch'],
    ['pt', 'Português'],
    ['it', 'Italiano'],
    ['ca', 'Català'],
];

// ── Ventana de preferencias ───────────────────────────────────────────────────

export default class ProductivityHealthPrefs extends ExtensionPreferences {

    fillPreferencesWindow(window: Adw.PreferencesWindow) {
        // @ts-ignore
        const settings = this.getSettings(EXT_SCHEMA);
        window.set_default_size(500, 500);

        // ── Pagina: General ────────────────────────────────────────────────
        const pageGeneral = new Adw.PreferencesPage({
            title: 'General',
            icon_name: 'preferences-system-symbolic',
        });
        window.add(pageGeneral);

        // Grupo: Idioma
        const grpLang = new Adw.PreferencesGroup({
            title: 'Idioma de la interfaz',
            description:
                'Cambia el idioma del menu del panel. ' +
                'Desactiva y reactiva la extension para aplicar el cambio.',
        });
        pageGeneral.add(grpLang);

        const langModel = new Gtk.StringList();
        const langCodes: string[] = [];
        for (const [code, label] of LANGUAGES) {
            langModel.append(label);
            langCodes.push(code);
        }

        const currentLang = settings.get_string('ui-language');
        const currentIdx  = Math.max(0, langCodes.indexOf(currentLang));

        const langRow = new Adw.ComboRow({
            title: 'Idioma',
            model: langModel,
            selected: currentIdx,
        });
        langRow.connect('notify::selected', () => {
            const idx = langRow.selected;
            if (idx >= 0 && idx < langCodes.length)
                settings.set_string('ui-language', langCodes[idx]);
        });
        grpLang.add(langRow);

        // Grupo: Barra de panel
        const grpPanel = new Adw.PreferencesGroup({ title: 'Barra de panel' });
        pageGeneral.add(grpPanel);

        const showBreakRow = new Adw.SwitchRow({
            title: 'Mostrar tiempo en descanso',
            subtitle:
                'Muestra la cuenta regresiva en la barra durante los periodos de descanso.\n' +
                'Desactivado: aparece solo "[texto]  X/Y".',
        });
        settings.bind('show-break-time-in-bar', showBreakRow, 'active', Gio.SettingsBindFlags.DEFAULT);
        grpPanel.add(showBreakRow);

        // ── Pagina: Acerca de ──────────────────────────────────────────────
        const pageAbout = new Adw.PreferencesPage({
            title: 'Acerca de',
            icon_name: 'help-about-symbolic',
        });
        window.add(pageAbout);

        const grpInfo = new Adw.PreferencesGroup({ title: 'Productivity & Health' });
        pageAbout.add(grpInfo);

        for (const [title, subtitle] of [
            ['Version',     '2.0.0'],
            ['GNOME',       '45+ / 50 (Wayland)'],
            ['Licencia',    'GPL-2.0-or-later'],
            ['Descripcion', 'Pomodoro adaptativo, luz nocturna automatica y notas de sesion.'],
        ] as [string, string][]) {
            grpInfo.add(new Adw.ActionRow({ title, subtitle }));
        }

        const grpReset = new Adw.PreferencesGroup({ title: 'Restablecer' });
        pageAbout.add(grpReset);

        const resetBtn = new Gtk.Button({
            label: 'Restablecer todos los valores por defecto',
            css_classes: ['destructive-action'],
            halign: Gtk.Align.CENTER,
            margin_top: 6,
            margin_bottom: 6,
        });
        resetBtn.connect('clicked', () => {
            const dlg = new Adw.AlertDialog({
                heading: 'Restablecer preferencias',
                body: 'Se restauraran todos los ajustes. Esta accion no se puede deshacer.',
            });
            dlg.add_response('cancel',  'Cancelar');
            dlg.add_response('confirm', 'Restablecer');
            dlg.set_response_appearance('confirm', Adw.ResponseAppearance.DESTRUCTIVE);
            dlg.connect('response', (_: any, r: string) => {
                if (r === 'confirm') this._resetAll(settings);
            });
            dlg.present(window);
        });

        const resetRow = new Adw.ActionRow({ title: '' });
        resetRow.add_suffix(resetBtn);
        grpReset.add(resetRow);
    }

    private _resetAll(s: Gio.Settings) {
        for (const k of [
            'ui-language', 'show-break-time-in-bar',
            'focus-mins', 'short-break-mins', 'long-break-mins',
            'cycles-per-pomodoro', 'pomodoros-per-day',
            'day-temp-k', 'night-temp-k', 'night-start-hour', 'night-end-hour',
        ]) s.reset(k);
    }
}