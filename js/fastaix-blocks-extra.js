/*
 * FastAIX Studio - extra blocks: component state (fields), dynamic components,
 * beautifier (styles and animations), chatbot UI, HTTP and JSON, timers,
 * dialogs, device extras and utilities.
 *
 * Each block has:
 *   - a Blockly definition (EXTRA_BLOCKS)
 *   - a Java generator in FASTAIX_GEN.expr / FASTAIX_GEN.stmt / FASTAIX_GEN.top
 *   - a place in the toolbox (categoriasExtrasToolbox)
 *
 * To add a block: add its JSON definition, its generator and its toolbox entry,
 * then add an example or a test in tests/ that compiles it with FAST-CLI.
 * Author: Francisco Iago Lira Passos.
 */
(function (root) {
  'use strict';
  const GEN = root.FASTAIX_GEN = root.FASTAIX_GEN || { expr: {}, stmt: {}, top: {} };
  const H = () => GEN.H;

  const CORES = {
    estado: '#BE185D',
    dinamico: '#EA580C',
    estilo: '#DB2777',
    chat: '#06B6D4',
    rede: '#2563EB',
    tempo: '#9333EA',
    dialogo: '#0891B2',
    aparelho: '#0284C7',
    util: '#0F766E',
  };

  const TIPOS_CAMPO = [
    ['String', 'String'], ['int', 'int'], ['double', 'double'], ['long', 'long'], ['boolean', 'boolean'],
    ['color', 'color'], ['YailList', 'YailList'], ['YailDictionary', 'YailDictionary'],
    ['AndroidViewComponent', 'AndroidViewComponent'], ['Component', 'Component'], ['Object', 'Object'],
  ];

  const EXTRA_BLOCKS = [
    // ---------------- Component state (fields) ----------------
    {
      type: 'fast_field_declare',
      message0: 'field %1 type %2 %3 initial value %4 expose as @Property %5 in Designer %6 %7 description %8',
      args0: [
        { type: 'field_input', name: 'NAME', text: 'Counter' },
        { type: 'field_dropdown', name: 'TYPE', options: TIPOS_CAMPO },
        { type: 'input_dummy' },
        { type: 'input_value', name: 'VALUE' },
        { type: 'field_checkbox', name: 'PROP', checked: false },
        { type: 'field_checkbox', name: 'DESIGNER', checked: false },
        { type: 'input_dummy' },
        { type: 'field_input', name: 'DESC', text: 'Stores a value.' },
      ],
      colour: CORES.estado,
      tooltip: 'A private field of the component that keeps a value between calls. Tick "@Property" to read and change it from App Inventor blocks, and "Designer" to show it in the Properties panel.',
    },
    {
      type: 'fast_field_get', message0: 'field %1',
      args0: [{ type: 'field_input', name: 'NAME', text: 'Counter' }],
      output: null, colour: CORES.estado, tooltip: 'Reads a field declared with a "field" block.',
    },
    {
      type: 'fast_field_set', message0: 'set field %1 to %2',
      args0: [{ type: 'field_input', name: 'NAME', text: 'Counter' }, { type: 'input_value', name: 'VALUE' }],
      previousStatement: null, nextStatement: null, colour: CORES.estado, tooltip: 'Changes the value of a field.',
    },
    {
      type: 'fast_field_change', message0: 'change field %1 by %2',
      args0: [{ type: 'field_input', name: 'NAME', text: 'Counter' }, { type: 'input_value', name: 'DELTA' }],
      previousStatement: null, nextStatement: null, colour: CORES.estado, tooltip: 'Adds a number to a numeric field (or appends text to a String field).',
    },

    // ---------------- Dynamic components ----------------
    {
      type: 'fast_dyn_create',
      message0: 'create %1 id %2 text %3 in arrangement %4 when clicked fire event %5',
      args0: [
        { type: 'field_dropdown', name: 'KIND', options: [['Button', 'Button'], ['Label', 'Label'], ['TextBox', 'TextBox'], ['PasswordTextBox', 'PasswordTextBox'], ['CheckBox', 'CheckBox'], ['Switch', 'Switch'], ['Image (URL or asset)', 'Image'], ['Divider line', 'Divider'], ['Space (text = height dp)', 'Space']] },
        { type: 'input_value', name: 'ID' },
        { type: 'input_value', name: 'TEXT' },
        { type: 'input_value', name: 'CONTAINER' },
        { type: 'field_input', name: 'EVENT', text: 'ComponentClicked' },
      ],
      inputsInline: false, previousStatement: null, nextStatement: null, colour: CORES.dinamico,
      tooltip: 'Creates a native view at run time inside a VerticalArrangement or HorizontalArrangement passed as AndroidViewComponent. Declare an @Event with one String parameter (the id) to receive clicks. Leave the event name empty for no click event.',
    },
    {
      type: 'fast_dyn_set', message0: 'set %1 of dynamic %2 to %3',
      args0: [
        { type: 'field_dropdown', name: 'PROP', options: [['Text', 'Text'], ['Hint', 'Hint'], ['Visible', 'Visible'], ['Enabled', 'Enabled'], ['Checked', 'Checked'], ['TextSize (sp)', 'TextSize'], ['TextColor', 'TextColor'], ['BackgroundColor', 'BackgroundColor'], ['Width (dp, -1 fill, -2 auto)', 'Width'], ['Height (dp, -1 fill, -2 auto)', 'Height'], ['Image (URL or asset)', 'Image']] },
        { type: 'input_value', name: 'ID' },
        { type: 'input_value', name: 'VALUE' },
      ],
      inputsInline: true, previousStatement: null, nextStatement: null, colour: CORES.dinamico, tooltip: 'Changes a property of a dynamic component by its id.',
    },
    {
      type: 'fast_dyn_get_text', message0: 'text of dynamic %1',
      args0: [{ type: 'input_value', name: 'ID' }], output: 'String', colour: CORES.dinamico, tooltip: 'Text of a dynamic Label, Button or TextBox.',
    },
    {
      type: 'fast_dyn_is_checked', message0: 'dynamic %1 is checked?',
      args0: [{ type: 'input_value', name: 'ID' }], output: 'Boolean', colour: CORES.dinamico, tooltip: 'True when a dynamic CheckBox or Switch is on.',
    },
    {
      type: 'fast_dyn_exists', message0: 'dynamic %1 exists?',
      args0: [{ type: 'input_value', name: 'ID' }], output: 'Boolean', colour: CORES.dinamico, tooltip: 'True when a dynamic component with this id exists.',
    },
    {
      type: 'fast_dyn_ids', message0: 'ids of all dynamic components', output: 'YailList', colour: CORES.dinamico, tooltip: 'List with the ids of every dynamic component.',
    },
    {
      type: 'fast_dyn_remove', message0: 'remove dynamic %1',
      args0: [{ type: 'input_value', name: 'ID' }], previousStatement: null, nextStatement: null, colour: CORES.dinamico, tooltip: 'Removes one dynamic component.',
    },
    {
      type: 'fast_dyn_clear', message0: 'remove all views inside arrangement %1',
      args0: [{ type: 'input_value', name: 'CONTAINER' }], previousStatement: null, nextStatement: null, colour: CORES.dinamico, tooltip: 'Removes every view inside the arrangement.',
    },
    {
      type: 'fast_dyn_count', message0: 'number of views inside arrangement %1',
      args0: [{ type: 'input_value', name: 'CONTAINER' }], output: 'Number', colour: CORES.dinamico, tooltip: 'How many views the arrangement holds.',
    },

    // ---------------- Beautifier ----------------
    {
      type: 'fast_style_shape', message0: 'style %1 background %2 corner radius %3 dp border %4 dp border color %5',
      args0: [{ type: 'input_value', name: 'COMP' }, { type: 'input_value', name: 'COLOR' }, { type: 'input_value', name: 'RADIUS' }, { type: 'input_value', name: 'BORDER' }, { type: 'input_value', name: 'BORDER_COLOR' }],
      inputsInline: false, previousStatement: null, nextStatement: null, colour: CORES.estilo,
      tooltip: 'Rounded background with border for any visible component (or dynamic id). Colors: App Inventor color or text like "#4B3FD8".',
    },
    {
      type: 'fast_style_gradient', message0: 'gradient on %1 from %2 to %3 direction %4 corner radius %5 dp',
      args0: [{ type: 'input_value', name: 'COMP' }, { type: 'input_value', name: 'COLOR1' }, { type: 'input_value', name: 'COLOR2' },
        { type: 'field_dropdown', name: 'ORIENT', options: [['top to bottom', 'TOP_BOTTOM'], ['left to right', 'LEFT_RIGHT'], ['diagonal', 'TL_BR'], ['bottom to top', 'BOTTOM_TOP']] },
        { type: 'input_value', name: 'RADIUS' }],
      inputsInline: false, previousStatement: null, nextStatement: null, colour: CORES.estilo, tooltip: 'Gradient background with rounded corners.',
    },
    {
      type: 'fast_style_shadow', message0: 'shadow on %1 elevation %2 dp',
      args0: [{ type: 'input_value', name: 'COMP' }, { type: 'input_value', name: 'ELEVATION' }],
      inputsInline: true, previousStatement: null, nextStatement: null, colour: CORES.estilo, tooltip: 'Material shadow (Android 5+). Works best with a background color or shape.',
    },
    {
      type: 'fast_style_spacing', message0: 'spacing of %1 padding %2 dp margin %3 dp',
      args0: [{ type: 'input_value', name: 'COMP' }, { type: 'input_value', name: 'PADDING' }, { type: 'input_value', name: 'MARGIN' }],
      inputsInline: true, previousStatement: null, nextStatement: null, colour: CORES.estilo, tooltip: 'Inner padding and outer margin in dp.',
    },
    {
      type: 'fast_style_transform', message0: 'transform %1 opacity %2 rotation %3° scale %4',
      args0: [{ type: 'input_value', name: 'COMP' }, { type: 'input_value', name: 'ALPHA' }, { type: 'input_value', name: 'ROTATION' }, { type: 'input_value', name: 'SCALE' }],
      inputsInline: true, previousStatement: null, nextStatement: null, colour: CORES.estilo, tooltip: 'Opacity (0 to 1), rotation in degrees and scale (1 = normal).',
    },
    {
      type: 'fast_style_text', message0: 'text style of %1 size %2 sp color %3 bold %4 font %5',
      args0: [{ type: 'input_value', name: 'COMP' }, { type: 'input_value', name: 'SIZE' }, { type: 'input_value', name: 'COLOR' }, { type: 'field_checkbox', name: 'BOLD', checked: false },
        { type: 'field_dropdown', name: 'FONT', options: [['default', 'default'], ['sans-serif', 'sans-serif'], ['serif', 'serif'], ['monospace', 'monospace'], ['condensed', 'sans-serif-condensed'], ['medium', 'sans-serif-medium'], ['light', 'sans-serif-light']] }],
      inputsInline: false, previousStatement: null, nextStatement: null, colour: CORES.estilo, tooltip: 'Text size, color, weight and font of a Label, Button or TextBox.',
    },
    {
      type: 'fast_style_ripple', message0: 'touch ripple on %1 color %2',
      args0: [{ type: 'input_value', name: 'COMP' }, { type: 'input_value', name: 'COLOR' }],
      inputsInline: true, previousStatement: null, nextStatement: null, colour: CORES.estilo, tooltip: 'Material ripple effect when the view is touched (Android 5+).',
    },
    {
      type: 'fast_style_animate', message0: 'animate %1 %2 duration %3 ms',
      args0: [{ type: 'input_value', name: 'COMP' },
        { type: 'field_dropdown', name: 'ANIM', options: [['fade in', 'FADE_IN'], ['fade out', 'FADE_OUT'], ['pulse', 'PULSE'], ['shake', 'SHAKE'], ['slide up', 'SLIDE_UP'], ['spin', 'SPIN'], ['bounce', 'BOUNCE']] },
        { type: 'input_value', name: 'DURATION' }],
      inputsInline: true, previousStatement: null, nextStatement: null, colour: CORES.estilo, tooltip: 'Plays a short animation on a view.',
    },
    {
      type: 'fast_color_hex', message0: 'color %1',
      args0: [{ type: 'input_value', name: 'TEXT' }], output: 'Number', colour: CORES.estilo, tooltip: 'Turns "#RRGGBB", "#AARRGGBB" or a color name into an App Inventor color.',
    },
    {
      type: 'fast_color_rgb', message0: 'color red %1 green %2 blue %3 alpha %4',
      args0: [{ type: 'input_value', name: 'R' }, { type: 'input_value', name: 'G' }, { type: 'input_value', name: 'B' }, { type: 'input_value', name: 'A' }],
      inputsInline: true, output: 'Number', colour: CORES.estilo, tooltip: 'Makes a color from 0-255 parts.',
    },
    {
      type: 'fast_color_random', message0: 'random pleasant color', output: 'Number', colour: CORES.estilo, tooltip: 'A random bright color.',
    },

    // ---------------- Chatbot extras ----------------
    {
      type: 'fast_chatbot_typing', message0: 'Chatbot: %1 typing indicator',
      args0: [{ type: 'field_dropdown', name: 'SHOW', options: [['show', 'TRUE'], ['hide', 'FALSE']] }],
      previousStatement: null, nextStatement: null, colour: CORES.chat, tooltip: 'Shows or hides the "typing..." bubble.',
    },
    {
      type: 'fast_chatbot_theme', message0: 'Chatbot: colors user bubble %1 bot bubble %2 background %3',
      args0: [{ type: 'input_value', name: 'USER' }, { type: 'input_value', name: 'BOT' }, { type: 'input_value', name: 'BG' }],
      inputsInline: false, previousStatement: null, nextStatement: null, colour: CORES.chat, tooltip: 'Chat colors (App Inventor colors or "#RRGGBB").',
    },
    {
      type: 'fast_chatbot_count', message0: 'Chatbot: number of messages', output: 'Number', colour: CORES.chat, tooltip: 'How many bubbles the chat shows.',
    },

    // ---------------- HTTP & JSON ----------------
    {
      type: 'fast_http_async',
      message0: 'HTTP %1 url %2 body %3 content type %4 %5 on success fire %6 (code, body) on error fire %7 (message)',
      args0: [
        { type: 'field_dropdown', name: 'METHOD', options: [['GET', 'GET'], ['POST', 'POST'], ['PUT', 'PUT'], ['PATCH', 'PATCH'], ['DELETE', 'DELETE']] },
        { type: 'input_value', name: 'URL' },
        { type: 'input_value', name: 'BODY' },
        { type: 'field_input', name: 'CTYPE', text: 'application/json' },
        { type: 'input_dummy' },
        { type: 'field_input', name: 'OK', text: 'GotResponse' },
        { type: 'field_input', name: 'ERR', text: 'RequestFailed' },
      ],
      inputsInline: false, previousStatement: null, nextStatement: null, colour: CORES.rede,
      tooltip: 'Runs the request in the background and fires your @Events on the screen thread. Declare the success event with (int code, String body) and the error event with (String message).',
    },
    {
      type: 'fast_json_get', message0: 'JSON %1 value at path %2',
      args0: [{ type: 'input_value', name: 'JSON' }, { type: 'input_value', name: 'PATH' }],
      inputsInline: true, output: 'String', colour: CORES.rede, tooltip: 'Reads a value from JSON text. Path like "data.items.0.name" (numbers are list positions, starting at 0). Returns "" when missing.',
    },
    {
      type: 'fast_url_encode', message0: 'URL encode %1',
      args0: [{ type: 'input_value', name: 'TEXT' }], output: 'String', colour: CORES.rede, tooltip: 'Encodes text to put it in a URL.',
    },

    // ---------------- Timers ----------------
    {
      type: 'fast_timer_start', message0: 'start timer %1 every %2 ms repeat %3 fire event %4 (id, ticks)',
      args0: [{ type: 'input_value', name: 'ID' }, { type: 'input_value', name: 'INTERVAL' }, { type: 'field_checkbox', name: 'REPEAT', checked: true }, { type: 'field_input', name: 'EVENT', text: 'TimerTick' }],
      inputsInline: true, previousStatement: null, nextStatement: null, colour: CORES.tempo,
      tooltip: 'Starts a named timer on the screen thread. Declare an @Event with (String id, int ticks).',
    },
    {
      type: 'fast_timer_stop', message0: 'stop timer %1',
      args0: [{ type: 'input_value', name: 'ID' }], previousStatement: null, nextStatement: null, colour: CORES.tempo, tooltip: 'Stops a named timer.',
    },
    {
      type: 'fast_timer_stop_all', message0: 'stop all timers', previousStatement: null, nextStatement: null, colour: CORES.tempo, tooltip: 'Stops every timer.',
    },
    {
      type: 'fast_timer_running', message0: 'timer %1 is running?',
      args0: [{ type: 'input_value', name: 'ID' }], output: 'Boolean', colour: CORES.tempo, tooltip: 'True while the timer runs.',
    },
    {
      type: 'fast_run_later', message0: 'after %1 ms do %2',
      args0: [{ type: 'input_value', name: 'MS' }, { type: 'input_statement', name: 'STACK' }],
      previousStatement: null, nextStatement: null, colour: CORES.tempo, tooltip: 'Runs the blocks later on the screen thread without freezing the app.',
    },

    // ---------------- Dialogs ----------------
    {
      type: 'fast_dialog_message', message0: 'show dialog title %1 message %2 OK button %3 cancel button %4 fire event %5 (choice)',
      args0: [{ type: 'input_value', name: 'TITLE' }, { type: 'input_value', name: 'MESSAGE' }, { type: 'input_value', name: 'OK' }, { type: 'input_value', name: 'CANCEL' }, { type: 'field_input', name: 'EVENT', text: 'DialogClosed' }],
      inputsInline: false, previousStatement: null, nextStatement: null, colour: CORES.dialogo,
      tooltip: 'Material dialog. The event receives the text of the button pressed. Leave the cancel text empty for one button.',
    },
    {
      type: 'fast_dialog_input', message0: 'ask text dialog title %1 message %2 hint %3 fire event %4 (text)',
      args0: [{ type: 'input_value', name: 'TITLE' }, { type: 'input_value', name: 'MESSAGE' }, { type: 'input_value', name: 'HINT' }, { type: 'field_input', name: 'EVENT', text: 'TextEntered' }],
      inputsInline: false, previousStatement: null, nextStatement: null, colour: CORES.dialogo, tooltip: 'Dialog with a text box. The event receives what the user typed.',
    },
    {
      type: 'fast_dialog_choice', message0: 'choose from list dialog title %1 options %2 fire event %3 (choice, index)',
      args0: [{ type: 'input_value', name: 'TITLE' }, { type: 'input_value', name: 'OPTIONS' }, { type: 'field_input', name: 'EVENT', text: 'OptionChosen' }],
      inputsInline: false, previousStatement: null, nextStatement: null, colour: CORES.dialogo, tooltip: 'Options can be a list or text separated by commas. Index starts at 1.',
    },

    // ---------------- Device extras ----------------
    { type: 'fast_battery_level', message0: 'battery level %', output: 'Number', colour: CORES.aparelho, tooltip: 'Battery charge from 0 to 100.' },
    {
      type: 'fast_flashlight', message0: 'flashlight %1',
      args0: [{ type: 'input_value', name: 'ON' }], previousStatement: null, nextStatement: null, colour: CORES.aparelho, tooltip: 'Turns the camera flash on or off (Android 6+).',
    },
    {
      type: 'fast_keep_screen_on', message0: 'keep screen on %1',
      args0: [{ type: 'input_value', name: 'ON' }], previousStatement: null, nextStatement: null, colour: CORES.aparelho, tooltip: 'Stops the screen from turning off while the app is open.',
    },
    {
      type: 'fast_status_bar_color', message0: 'status bar color %1',
      args0: [{ type: 'input_value', name: 'COLOR' }], previousStatement: null, nextStatement: null, colour: CORES.aparelho, tooltip: 'Color of the top system bar (Android 5+).',
    },
    {
      type: 'fast_fullscreen', message0: 'full screen %1',
      args0: [{ type: 'input_value', name: 'ON' }], previousStatement: null, nextStatement: null, colour: CORES.aparelho, tooltip: 'Hides or shows the status bar.',
    },
    { type: 'fast_hide_keyboard', message0: 'hide keyboard', previousStatement: null, nextStatement: null, colour: CORES.aparelho, tooltip: 'Closes the on-screen keyboard.' },
    {
      type: 'fast_beep', message0: 'beep for %1 ms',
      args0: [{ type: 'input_value', name: 'MS' }], previousStatement: null, nextStatement: null, colour: CORES.aparelho, tooltip: 'Plays a short beep sound.',
    },
    {
      type: 'fast_app_installed', message0: 'app %1 is installed?',
      args0: [{ type: 'input_value', name: 'PACKAGE' }], output: 'Boolean', colour: CORES.aparelho, tooltip: 'True when the package is installed (Android 11+ may need a <queries> tag in the manifest).',
    },
    {
      type: 'fast_tts_speak', message0: 'speak %1 language %2 speed %3 pitch %4',
      args0: [{ type: 'input_value', name: 'TEXT' }, { type: 'input_value', name: 'LANG' }, { type: 'input_value', name: 'RATE' }, { type: 'input_value', name: 'PITCH' }],
      inputsInline: false, previousStatement: null, nextStatement: null, colour: CORES.aparelho, tooltip: 'Reads text aloud with the phone voice. Language like "en-US" or "pt-BR". Speed and pitch: 1 is normal.',
    },
    { type: 'fast_tts_stop', message0: 'stop speaking', previousStatement: null, nextStatement: null, colour: CORES.aparelho, tooltip: 'Stops the voice.' },

    // ---------------- Utilities ----------------
    {
      type: 'fast_hash', message0: '%1 hash of %2',
      args0: [{ type: 'field_dropdown', name: 'ALGO', options: [['SHA-256', 'SHA-256'], ['SHA-1', 'SHA-1'], ['SHA-512', 'SHA-512'], ['MD5', 'MD5']] }, { type: 'input_value', name: 'TEXT' }],
      inputsInline: true, output: 'String', colour: CORES.util, tooltip: 'Hexadecimal hash of the text (UTF-8).',
    },
    { type: 'fast_uuid', message0: 'new unique id (UUID)', output: 'String', colour: CORES.util, tooltip: 'A random unique id.' },
    {
      type: 'fast_now_format', message0: 'current date and time as %1',
      args0: [{ type: 'input_value', name: 'PATTERN' }], output: 'String', colour: CORES.util, tooltip: 'Pattern like "dd/MM/yyyy HH:mm" or "yyyy-MM-dd".',
    },
    {
      type: 'fast_millis_format', message0: 'format time %1 ms as %2',
      args0: [{ type: 'input_value', name: 'MILLIS' }, { type: 'input_value', name: 'PATTERN' }], inputsInline: true, output: 'String', colour: CORES.util, tooltip: 'Formats a time in milliseconds with a pattern.',
    },
    { type: 'fast_now_millis', message0: 'current time in ms', output: 'Number', colour: CORES.util, tooltip: 'Milliseconds since 1970.' },
    {
      type: 'fast_number_format', message0: 'format number %1 with %2 decimals',
      args0: [{ type: 'input_value', name: 'NUM' }, { type: 'input_value', name: 'DECIMALS' }], inputsInline: true, output: 'String', colour: CORES.util, tooltip: 'Number as text with a fixed number of decimals.',
    },
    {
      type: 'fast_text_transform', message0: '%1 of text %2',
      args0: [{ type: 'field_dropdown', name: 'OP', options: [['reverse', 'REVERSE'], ['capitalize words', 'CAPITALIZE'], ['remove accents', 'NO_ACCENTS'], ['slug (url-friendly)', 'SLUG']] }, { type: 'input_value', name: 'TEXT' }],
      inputsInline: true, output: 'String', colour: CORES.util, tooltip: 'Transforms text.',
    },
    {
      type: 'fast_text_count', message0: 'count %1 in text %2',
      args0: [{ type: 'field_dropdown', name: 'WHAT', options: [['words', 'WORDS'], ['characters (no spaces)', 'CHARS'], ['lines', 'LINES'], ['vowels', 'VOWELS']] }, { type: 'input_value', name: 'TEXT' }],
      inputsInline: true, output: 'Number', colour: CORES.util, tooltip: 'Counts parts of the text.',
    },
  ];

  root.FASTAIX_EXTRA_BLOCKS = EXTRA_BLOCKS;

  // ===========================================================================
  // Generators
  // ===========================================================================
  const S = (b, n, fb) => GEN.texto(b, n, fb);
  const N = (b, n, fb) => GEN.numero(b, n, fb);
  const I = (b, n, fb) => GEN.inteiro(b, n, fb);
  const B = (b, n, fb) => GEN.logico(b, n, fb);
  const V = (b, n, fb) => GEN.valor(b, n, fb);
  const F = (b, n, fb) => GEN.campo(b, n, fb);
  const ctxName = 'form.$context()';

  function jt(tipo) { return tipo === 'color' ? 'int' : tipo; }
  function tipoDoCampo(nome) {
    const c = GEN.ctx();
    return (c && c.fieldTypes.get(GEN.javaIdent(nome, 'value'))) || 'Object';
  }

  // ---- fields
  GEN.top.fast_field_declare = {
    prepare(b) {
      const nome = GEN.javaIdent(b.getFieldValue('NAME'), 'value');
      GEN.ctx().fieldTypes.set(nome, jt(b.getFieldValue('TYPE') || 'String'));
    },
    member(b) {
      const nome = GEN.javaIdent(b.getFieldValue('NAME'), 'value');
      const tipoOrig = b.getFieldValue('TYPE') || 'String';
      const tipo = jt(tipoOrig);
      const alvo = b.getInputTargetBlock('VALUE');
      let ini = GEN.padraoDoTipo(tipo);
      if (alvo) {
        ini = GEN.converter(gerarExpressaoJava(alvo), GEN.tipoDe(alvo), tipo);
      }
      GEN.field(nome, `    private ${tipo} ${nome} = ${ini};`);
      if (b.getFieldValue('PROP') !== 'TRUE') return '';
      const desc = GEN.javaEscape(b.getFieldValue('DESC') || ('The ' + nome + ' value.'));
      let designer = '';
      if (b.getFieldValue('DESIGNER') === 'TRUE') {
        const ed = { String: 'PROPERTY_TYPE_STRING', int: 'PROPERTY_TYPE_INTEGER', long: 'PROPERTY_TYPE_INTEGER', double: 'PROPERTY_TYPE_FLOAT', boolean: 'PROPERTY_TYPE_BOOLEAN', color: 'PROPERTY_TYPE_COLOR' }[tipoOrig];
        if (ed) {
          let def = '';
          if (alvo && alvo.type === 'text') def = alvo.getFieldValue('TEXT') || '';
          else if (alvo && alvo.type === 'math_number') def = String(alvo.getFieldValue('NUM'));
          else if (alvo && alvo.type === 'logic_boolean') def = alvo.getFieldValue('BOOL') === 'TRUE' ? 'True' : 'False';
          else if (tipo === 'boolean') def = 'False';
          else if (tipo === 'int' || tipo === 'long' || tipo === 'double') def = '0';
          if (tipoOrig === 'color') {
            let hex = (alvo && alvo.type === 'text' ? alvo.getFieldValue('TEXT') : '#000000').replace('#', '').toUpperCase();
            if (/^[0-9A-F]{6}$/.test(hex)) hex = 'FF' + hex;
            def = /^[0-9A-F]{8}$/.test(hex) ? '&H' + hex : '&HFF000000';
          } else if (tipo === 'boolean') def = /^true$/i.test(def) ? 'True' : 'False';
          designer = `    @Designer(editorType = PropertyTypeConstants.${ed}, defaultValue = ${GEN.javaStr(def)})\n`;
        }
      }
      return `\n${designer}    @Property(description = "${desc}")\n    public void ${nome}(${tipo} value) {\n        this.${nome} = value;\n    }\n\n    @Property(description = "${desc}")\n    public ${tipo} ${nome}() {\n        return this.${nome};\n    }\n`;
    },
  };
  GEN.EXPR_TYPES.fast_field_get = (b) => tipoDoCampo(b.getFieldValue('NAME'));
  GEN.expr.fast_field_get = (b) => GEN.refCampo(GEN.javaIdent(b.getFieldValue('NAME'), 'value'));
  GEN.stmt.fast_field_set = (b, ind) => {
    const nome = GEN.javaIdent(b.getFieldValue('NAME'), 'value');
    const tipo = tipoDoCampo(nome);
    return `${ind}${GEN.refCampo(nome)} = ${GEN.valor(b, 'VALUE', GEN.padraoDoTipo(tipo), tipo)};\n`;
  };
  GEN.stmt.fast_field_change = (b, ind) => {
    const nome = GEN.javaIdent(b.getFieldValue('NAME'), 'value');
    const tipo = tipoDoCampo(nome);
    const r = GEN.refCampo(nome);
    if (tipo === 'String') return `${ind}${r} = ${r} + ${S(b, 'DELTA', '""')};\n`;
    if (GEN.isNumeric(tipo)) return `${ind}${r} = (${tipo}) (${r} + ${N(b, 'DELTA', '1')});\n`;
    H().num();
    return `${ind}${r} = _n(${r}) + ${N(b, 'DELTA', '1')};\n`;
  };

  // ---- dynamic components
  function dynHelpers() {
    H().box(); H().dp(); H().color(); H().bool(); H().num(); H().str();
    GEN.helper('loadImage', `    private void _loadImage(final android.widget.ImageView iv, final String src) {
        if (src == null || src.isEmpty()) return;
        com.google.appinventor.components.runtime.util.AsynchUtil.runAsynchronously(new Runnable() {
            @Override
            public void run() {
                android.graphics.Bitmap bmp = null;
                try {
                    java.io.InputStream in;
                    if (src.startsWith("http")) {
                        in = new java.net.URL(src).openStream();
                    } else {
                        try { in = form.openAssetForExtension(${GEN.ctx().className}.this, src); } catch (Exception e) { in = form.$context().getAssets().open(src); }
                    }
                    bmp = android.graphics.BitmapFactory.decodeStream(in);
                    in.close();
                } catch (Exception e) {
                    android.util.Log.e("FastAIX", "Image error: " + e.getMessage());
                }
                final android.graphics.Bitmap fin = bmp;
                if (fin != null) {
                    iv.post(new Runnable() { @Override public void run() { iv.setImageBitmap(fin); } });
                }
            }
        });
    }`);
    GEN.helper('dynCreate', `    private android.view.View _dynCreate(String kind, String id, String text, Object container) {
        android.view.ViewGroup box = _box(container);
        if (box == null) {
            android.util.Log.e("FastAIX", "Dynamic component: pass a VerticalArrangement or HorizontalArrangement.");
            return null;
        }
        _dynRemove(id);
        android.content.Context c = form.$context();
        android.view.View v;
        boolean fill = box instanceof android.widget.LinearLayout && ((android.widget.LinearLayout) box).getOrientation() == android.widget.LinearLayout.VERTICAL;
        int w = android.view.ViewGroup.LayoutParams.WRAP_CONTENT;
        int h = android.view.ViewGroup.LayoutParams.WRAP_CONTENT;
        if (kind.equals("Button")) {
            android.widget.Button bt = new android.widget.Button(c);
            bt.setText(text);
            bt.setAllCaps(false);
            v = bt;
            if (fill) w = android.view.ViewGroup.LayoutParams.MATCH_PARENT;
        } else if (kind.equals("TextBox") || kind.equals("PasswordTextBox")) {
            android.widget.EditText et = new android.widget.EditText(c);
            et.setHint(text);
            et.setSingleLine(true);
            if (kind.equals("PasswordTextBox")) {
                et.setInputType(android.text.InputType.TYPE_CLASS_TEXT | android.text.InputType.TYPE_TEXT_VARIATION_PASSWORD);
            }
            v = et;
            if (fill) w = android.view.ViewGroup.LayoutParams.MATCH_PARENT;
        } else if (kind.equals("CheckBox")) {
            android.widget.CheckBox cb = new android.widget.CheckBox(c);
            cb.setText(text);
            v = cb;
        } else if (kind.equals("Switch")) {
            android.widget.Switch sw = new android.widget.Switch(c);
            sw.setText(text);
            v = sw;
            if (fill) w = android.view.ViewGroup.LayoutParams.MATCH_PARENT;
        } else if (kind.equals("Image")) {
            android.widget.ImageView iv = new android.widget.ImageView(c);
            iv.setAdjustViewBounds(true);
            iv.setScaleType(android.widget.ImageView.ScaleType.FIT_CENTER);
            _loadImage(iv, text);
            v = iv;
        } else if (kind.equals("Divider")) {
            v = new android.view.View(c);
            v.setBackgroundColor(0x33000000);
            w = android.view.ViewGroup.LayoutParams.MATCH_PARENT;
            h = Math.max(1, _dp(1));
        } else if (kind.equals("Space")) {
            v = new android.view.View(c);
            int size = _dp(_n(text) > 0 ? _n(text) : 16);
            w = fill ? android.view.ViewGroup.LayoutParams.MATCH_PARENT : size;
            h = fill ? size : android.view.ViewGroup.LayoutParams.MATCH_PARENT;
        } else {
            android.widget.TextView tv = new android.widget.TextView(c);
            tv.setText(text);
            v = tv;
        }
        v.setTag(id);
        android.widget.LinearLayout.LayoutParams lp = new android.widget.LinearLayout.LayoutParams(w, h);
        int m = _dp(4);
        lp.setMargins(m, m, m, m);
        box.addView(v, lp);
        _dynViews.put(id, v);
        _scrollToEnd(v);
        return v;
    }

    private void _dynRemove(String id) {
        android.view.View old = _dynViews.remove(id);
        if (old != null && old.getParent() instanceof android.view.ViewGroup) ((android.view.ViewGroup) old.getParent()).removeView(old);
    }

    private void _dynSet(String id, String prop, Object value) {
        android.view.View v = _dynViews.get(id);
        if (v == null) return;
        if (prop.equals("Visible")) v.setVisibility(_b(value) ? android.view.View.VISIBLE : android.view.View.GONE);
        else if (prop.equals("Enabled")) v.setEnabled(_b(value));
        else if (prop.equals("BackgroundColor")) v.setBackgroundColor(_color(value));
        else if (prop.equals("Width") || prop.equals("Height")) {
            android.view.ViewGroup.LayoutParams lp = v.getLayoutParams();
            if (lp == null) return;
            int n = (int) _n(value);
            int px = n == -1 ? android.view.ViewGroup.LayoutParams.MATCH_PARENT : (n == -2 ? android.view.ViewGroup.LayoutParams.WRAP_CONTENT : _dp(n));
            if (prop.equals("Width")) lp.width = px; else lp.height = px;
            v.setLayoutParams(lp);
        } else if (prop.equals("Image") && v instanceof android.widget.ImageView) _loadImage((android.widget.ImageView) v, _s(value));
        else if (prop.equals("Checked") && v instanceof android.widget.CompoundButton) ((android.widget.CompoundButton) v).setChecked(_b(value));
        else if (v instanceof android.widget.TextView) {
            android.widget.TextView tv = (android.widget.TextView) v;
            if (prop.equals("Text")) tv.setText(_s(value));
            else if (prop.equals("Hint")) tv.setHint(_s(value));
            else if (prop.equals("TextSize")) tv.setTextSize((float) _n(value));
            else if (prop.equals("TextColor")) tv.setTextColor(_color(value));
        }
    }`);
  }

  GEN.stmt.fast_dyn_create = (b, ind) => {
    dynHelpers();
    const kind = F(b, 'KIND', 'Button');
    if (kind === 'Image') GEN.perm('android.permission.INTERNET');
    const v = GEN.tmp('v'), id = GEN.tmp('id');
    const evento = (b.getFieldValue('EVENT') || '').trim();
    let s = `${ind}{\n${ind}    final String ${id} = ${S(b, 'ID', '"item1"')};\n${ind}    android.view.View ${v} = _dynCreate(${GEN.javaStr(kind)}, ${id}, ${S(b, 'TEXT', '""')}, ${V(b, 'CONTAINER', 'null')});\n`;
    if (evento && !['TextBox', 'PasswordTextBox', 'Divider', 'Space'].includes(kind)) {
      s += `${ind}    if (${v} != null) {\n${ind}        ${v}.setOnClickListener(new android.view.View.OnClickListener() {\n${ind}            @Override\n${ind}            public void onClick(android.view.View view) {\n${GEN.disparar(evento, [id], ind + '                ', ['String'])}${ind}            }\n${ind}        });\n${ind}    }\n`;
    }
    return s + `${ind}}\n`;
  };
  GEN.stmt.fast_dyn_set = (b, ind) => { dynHelpers(); return `${ind}_dynSet(${S(b, 'ID', '""')}, ${GEN.javaStr(F(b, 'PROP', 'Text'))}, ${V(b, 'VALUE', '""')});\n`; };
  GEN.expr.fast_dyn_get_text = (b) => {
    dynHelpers();
    GEN.helper('dynText', `    private String _dynText(String id) {
        android.view.View v = _dynViews.get(id);
        return (v instanceof android.widget.TextView) ? ((android.widget.TextView) v).getText().toString() : "";
    }`);
    return `_dynText(${S(b, 'ID', '""')})`;
  };
  GEN.expr.fast_dyn_is_checked = (b) => {
    dynHelpers();
    GEN.helper('dynChecked', `    private boolean _dynChecked(String id) {
        android.view.View v = _dynViews.get(id);
        return (v instanceof android.widget.CompoundButton) && ((android.widget.CompoundButton) v).isChecked();
    }`);
    return `_dynChecked(${S(b, 'ID', '""')})`;
  };
  GEN.expr.fast_dyn_exists = (b) => { dynHelpers(); return `_dynViews.containsKey(${S(b, 'ID', '""')})`; };
  GEN.expr.fast_dyn_ids = () => { dynHelpers(); return 'YailList.makeList(new java.util.ArrayList<Object>(_dynViews.keySet()))'; };
  GEN.stmt.fast_dyn_remove = (b, ind) => { dynHelpers(); return `${ind}_dynRemove(${S(b, 'ID', '""')});\n`; };
  GEN.stmt.fast_dyn_clear = (b, ind) => {
    dynHelpers();
    GEN.helper('dynClear', `    private void _dynClear(Object container) {
        android.view.ViewGroup box = _box(container);
        if (box == null) return;
        java.util.Iterator<java.util.Map.Entry<String, android.view.View>> it = _dynViews.entrySet().iterator();
        while (it.hasNext()) {
            if (it.next().getValue().getParent() == box) it.remove();
        }
        box.removeAllViews();
    }`);
    return `${ind}_dynClear(${V(b, 'CONTAINER', 'null')});\n`;
  };
  GEN.expr.fast_dyn_count = (b) => { dynHelpers(); return `(_box(${V(b, 'CONTAINER', 'null')}) == null ? 0 : _box(${V(b, 'CONTAINER', 'null')}).getChildCount())`; };
  GEN.EXPR_TYPES.fast_dyn_count = () => 'int';
  GEN.EXPR_TYPES.fast_dyn_exists = () => 'boolean';
  GEN.EXPR_TYPES.fast_dyn_is_checked = () => 'boolean';

  // ---- beautifier
  function estiloBase() { H().view(); H().dp(); H().color(); }
  GEN.stmt.fast_style_shape = (b, ind) => {
    estiloBase();
    GEN.helper('styleShape', `    private void _styleShape(Object target, Object color, double radius, double border, Object borderColor) {
        android.view.View v = _view(target);
        if (v == null) return;
        android.graphics.drawable.GradientDrawable g = new android.graphics.drawable.GradientDrawable();
        g.setColor(_color(color));
        g.setCornerRadius(_dp(radius));
        if (border > 0) g.setStroke(_dp(border), _color(borderColor));
        v.setBackground(g);
    }`);
    return `${ind}_styleShape(${V(b, 'COMP', 'null')}, ${V(b, 'COLOR', '"#FFFFFF"')}, ${N(b, 'RADIUS', '12')}, ${N(b, 'BORDER', '0')}, ${V(b, 'BORDER_COLOR', '"#00000000"')});\n`;
  };
  GEN.stmt.fast_style_gradient = (b, ind) => {
    estiloBase();
    GEN.helper('styleGradient', `    private void _styleGradient(Object target, Object c1, Object c2, String orient, double radius) {
        android.view.View v = _view(target);
        if (v == null) return;
        android.graphics.drawable.GradientDrawable.Orientation o = android.graphics.drawable.GradientDrawable.Orientation.valueOf(orient);
        android.graphics.drawable.GradientDrawable g = new android.graphics.drawable.GradientDrawable(o, new int[]{ _color(c1), _color(c2) });
        g.setCornerRadius(_dp(radius));
        v.setBackground(g);
    }`);
    const o = ['TOP_BOTTOM', 'LEFT_RIGHT', 'TL_BR', 'BOTTOM_TOP'].includes(F(b, 'ORIENT')) ? F(b, 'ORIENT') : 'TOP_BOTTOM';
    return `${ind}_styleGradient(${V(b, 'COMP', 'null')}, ${V(b, 'COLOR1', '"#4B3FD8"')}, ${V(b, 'COLOR2', '"#06B6D4"')}, ${GEN.javaStr(o)}, ${N(b, 'RADIUS', '0')});\n`;
  };
  GEN.stmt.fast_style_shadow = (b, ind) => {
    estiloBase();
    GEN.helper('styleShadow', `    private void _styleShadow(Object target, double elevation) {
        android.view.View v = _view(target);
        if (v == null || android.os.Build.VERSION.SDK_INT < 21) return;
        v.setElevation(_dp(elevation));
        v.setTranslationZ(0);
        if (v.getParent() instanceof android.view.ViewGroup) ((android.view.ViewGroup) v.getParent()).setClipToPadding(false);
    }`);
    return `${ind}_styleShadow(${V(b, 'COMP', 'null')}, ${N(b, 'ELEVATION', '6')});\n`;
  };
  GEN.stmt.fast_style_spacing = (b, ind) => {
    estiloBase();
    GEN.helper('styleSpacing', `    private void _styleSpacing(Object target, double padding, double margin) {
        android.view.View v = _view(target);
        if (v == null) return;
        int p = _dp(padding);
        v.setPadding(p, p, p, p);
        android.view.ViewGroup.LayoutParams lp = v.getLayoutParams();
        if (lp instanceof android.view.ViewGroup.MarginLayoutParams) {
            int m = _dp(margin);
            ((android.view.ViewGroup.MarginLayoutParams) lp).setMargins(m, m, m, m);
            v.setLayoutParams(lp);
        }
    }`);
    return `${ind}_styleSpacing(${V(b, 'COMP', 'null')}, ${N(b, 'PADDING', '12')}, ${N(b, 'MARGIN', '6')});\n`;
  };
  GEN.stmt.fast_style_transform = (b, ind) => {
    estiloBase();
    return `${ind}{\n${ind}    android.view.View ${'_tv'} = _view(${V(b, 'COMP', 'null')});\n${ind}    if (_tv != null) {\n${ind}        _tv.setAlpha((float) Math.max(0, Math.min(1, ${N(b, 'ALPHA', '1')})));\n${ind}        _tv.setRotation((float) ${N(b, 'ROTATION', '0')});\n${ind}        _tv.setScaleX((float) ${N(b, 'SCALE', '1')});\n${ind}        _tv.setScaleY((float) ${N(b, 'SCALE', '1')});\n${ind}    }\n${ind}}\n`;
  };
  GEN.stmt.fast_style_text = (b, ind) => {
    estiloBase();
    GEN.helper('styleText', `    private void _styleText(Object target, double size, Object color, boolean bold, String font) {
        android.view.View v = _view(target);
        if (v instanceof android.view.ViewGroup && ((android.view.ViewGroup) v).getChildCount() > 0 && !(v instanceof android.widget.TextView)) {
            android.view.View first = ((android.view.ViewGroup) v).getChildAt(0);
            if (first instanceof android.widget.TextView) v = first;
        }
        if (!(v instanceof android.widget.TextView)) return;
        android.widget.TextView tv = (android.widget.TextView) v;
        if (size > 0) tv.setTextSize((float) size);
        if (color != null) tv.setTextColor(_color(color));
        android.graphics.Typeface base = font.equals("default") ? android.graphics.Typeface.DEFAULT : android.graphics.Typeface.create(font, android.graphics.Typeface.NORMAL);
        tv.setTypeface(base, bold ? android.graphics.Typeface.BOLD : android.graphics.Typeface.NORMAL);
    }`);
    return `${ind}_styleText(${V(b, 'COMP', 'null')}, ${N(b, 'SIZE', '0')}, ${V(b, 'COLOR', 'null')}, ${F(b, 'BOLD') === 'TRUE'}, ${GEN.javaStr(F(b, 'FONT', 'default'))});\n`;
  };
  GEN.stmt.fast_style_ripple = (b, ind) => {
    estiloBase();
    GEN.helper('styleRipple', `    private void _styleRipple(Object target, Object color) {
        android.view.View v = _view(target);
        if (v == null || android.os.Build.VERSION.SDK_INT < 21) return;
        android.graphics.drawable.Drawable content = v.getBackground();
        android.graphics.drawable.GradientDrawable mask = new android.graphics.drawable.GradientDrawable();
        mask.setColor(0xFFFFFFFF);
        if (content instanceof android.graphics.drawable.GradientDrawable && android.os.Build.VERSION.SDK_INT >= 24) {
            mask.setCornerRadius(((android.graphics.drawable.GradientDrawable) content).getCornerRadius());
        }
        v.setBackground(new android.graphics.drawable.RippleDrawable(android.content.res.ColorStateList.valueOf(_color(color)), content, mask));
        v.setClickable(true);
    }`);
    return `${ind}_styleRipple(${V(b, 'COMP', 'null')}, ${V(b, 'COLOR', '"#33000000"')});\n`;
  };
  GEN.stmt.fast_style_animate = (b, ind) => {
    estiloBase();
    GEN.helper('styleAnimate', `    private void _animate(Object target, String kind, long ms) {
        final android.view.View v = _view(target);
        if (v == null) return;
        v.animate().cancel();
        if (kind.equals("FADE_IN")) {
            v.setVisibility(android.view.View.VISIBLE);
            v.setAlpha(0f);
            v.animate().alpha(1f).setDuration(ms).start();
        } else if (kind.equals("FADE_OUT")) {
            v.animate().alpha(0f).setDuration(ms).start();
        } else if (kind.equals("PULSE")) {
            final long half = Math.max(1, ms / 2);
            v.animate().scaleX(1.12f).scaleY(1.12f).setDuration(half).withEndAction(new Runnable() {
                @Override
                public void run() { v.animate().scaleX(1f).scaleY(1f).setDuration(half).start(); }
            }).start();
        } else if (kind.equals("SHAKE")) {
            android.animation.ObjectAnimator a = android.animation.ObjectAnimator.ofFloat(v, "translationX", 0, 25, -25, 18, -18, 8, -8, 0);
            a.setDuration(ms);
            a.start();
        } else if (kind.equals("SLIDE_UP")) {
            v.setTranslationY(_dp(40));
            v.setAlpha(0f);
            v.animate().translationY(0).alpha(1f).setDuration(ms).start();
        } else if (kind.equals("SPIN")) {
            v.animate().rotationBy(360f).setDuration(ms).start();
        } else if (kind.equals("BOUNCE")) {
            android.animation.ObjectAnimator a = android.animation.ObjectAnimator.ofFloat(v, "translationY", -_dp(30), 0);
            a.setInterpolator(new android.view.animation.BounceInterpolator());
            a.setDuration(ms);
            a.start();
        }
    }`);
    return `${ind}_animate(${V(b, 'COMP', 'null')}, ${GEN.javaStr(F(b, 'ANIM', 'FADE_IN'))}, (long) ${N(b, 'DURATION', '400')});\n`;
  };
  GEN.expr.fast_color_hex = (b) => { H().color(); return `_color(${V(b, 'TEXT', '"#4B3FD8"')})`; };
  GEN.expr.fast_color_rgb = (b) => `android.graphics.Color.argb(${I(b, 'A', '255')}, ${I(b, 'R', '0')}, ${I(b, 'G', '0')}, ${I(b, 'B', '0')})`;
  GEN.expr.fast_color_random = () => 'android.graphics.Color.HSVToColor(new float[]{ (float) (Math.random() * 360), 0.65f, 0.92f })';
  ['fast_color_hex', 'fast_color_rgb', 'fast_color_random'].forEach((t) => { GEN.EXPR_TYPES[t] = () => 'int'; });

  // ---- chatbot
  function chatHelpers() {
    H().box(); H().dp(); H().color();
    GEN.field('_chatBox', '    private android.view.ViewGroup _chatBox;');
    GEN.field('_chatUserColor', '    private int _chatUserColor = 0xFF4B3FD8;');
    GEN.field('_chatBotColor', '    private int _chatBotColor = 0xFFEEF2FF;');
    GEN.field('_chatTyping', '    private android.view.View _chatTyping;');
    GEN.field('_chatCount', '    private int _chatCount = 0;');
    GEN.helper('chat', `    private void _chatInit(Object container, int background) {
        _chatBox = _box(container);
        if (_chatBox == null) {
            android.util.Log.e("FastAIX", "Chatbot: pass a VerticalArrangement or HorizontalArrangement (a scrollable one is best).");
            return;
        }
        if (_chatBox instanceof android.widget.LinearLayout) ((android.widget.LinearLayout) _chatBox).setOrientation(android.widget.LinearLayout.VERTICAL);
        if (background != 0) _chatBox.setBackgroundColor(background);
        _chatBox.setPadding(_dp(6), _dp(6), _dp(6), _dp(6));
    }

    private boolean _chatIsDark(int c) {
        double l = (0.299 * android.graphics.Color.red(c) + 0.587 * android.graphics.Color.green(c) + 0.114 * android.graphics.Color.blue(c)) / 255.0;
        return l < 0.6;
    }

    private android.view.View _chatBubble(boolean user, String text, String time) {
        android.content.Context c = form.$context();
        android.widget.LinearLayout row = new android.widget.LinearLayout(c);
        row.setOrientation(android.widget.LinearLayout.VERTICAL);
        row.setGravity(user ? android.view.Gravity.END : android.view.Gravity.START);
        row.setPadding(_dp(6), _dp(3), _dp(6), _dp(3));
        int bg = user ? _chatUserColor : _chatBotColor;
        android.widget.TextView bubble = new android.widget.TextView(c);
        bubble.setText(text);
        bubble.setTextSize(15f);
        bubble.setTextColor(_chatIsDark(bg) ? 0xFFFFFFFF : 0xFF0F172A);
        bubble.setPadding(_dp(14), _dp(10), _dp(14), _dp(10));
        bubble.setMaxWidth((int) (c.getResources().getDisplayMetrics().widthPixels * 0.78f));
        bubble.setTextIsSelectable(true);
        android.graphics.drawable.GradientDrawable g = new android.graphics.drawable.GradientDrawable();
        g.setColor(bg);
        float r = _dp(18), small = _dp(4);
        g.setCornerRadii(user ? new float[]{ r, r, r, r, small, small, r, r } : new float[]{ r, r, r, r, r, r, small, small });
        bubble.setBackground(g);
        row.addView(bubble, new android.widget.LinearLayout.LayoutParams(android.view.ViewGroup.LayoutParams.WRAP_CONTENT, android.view.ViewGroup.LayoutParams.WRAP_CONTENT));
        if (time != null && !time.isEmpty()) {
            android.widget.TextView t = new android.widget.TextView(c);
            t.setText(time);
            t.setTextSize(11f);
            t.setTextColor(0xFF94A3B8);
            t.setPadding(_dp(6), _dp(2), _dp(6), 0);
            row.addView(t);
        }
        return row;
    }

    private void _chatAdd(boolean user, String text, String time) {
        if (_chatBox == null) return;
        android.view.View row = _chatBubble(user, text, time);
        int at = _chatBox.getChildCount();
        if (_chatTyping != null && _chatTyping.getParent() == _chatBox) at = _chatBox.indexOfChild(_chatTyping);
        _chatBox.addView(row, at, new android.widget.LinearLayout.LayoutParams(android.view.ViewGroup.LayoutParams.MATCH_PARENT, android.view.ViewGroup.LayoutParams.WRAP_CONTENT));
        _chatCount++;
        _scrollToEnd(row);
    }

    private void _chatShowTyping(boolean show) {
        if (_chatBox == null) return;
        if (_chatTyping != null && _chatTyping.getParent() == _chatBox) _chatBox.removeView(_chatTyping);
        _chatTyping = null;
        if (show) {
            _chatTyping = _chatBubble(false, "typing...", "");
            _chatTyping.setAlpha(0.75f);
            _chatBox.addView(_chatTyping, new android.widget.LinearLayout.LayoutParams(android.view.ViewGroup.LayoutParams.MATCH_PARENT, android.view.ViewGroup.LayoutParams.WRAP_CONTENT));
            _scrollToEnd(_chatTyping);
        }
    }

    private void _chatClear() {
        if (_chatBox != null) _chatBox.removeAllViews();
        _chatTyping = null;
        _chatCount = 0;
    }`);
  }
  GEN.chatbotStatement = function (b, ind) {
    chatHelpers();
    switch (b.type) {
      case 'fast_chatbot_init': return `${ind}_chatInit(${V(b, 'CONTAINER', 'null')}, 0);\n`;
      case 'fast_chatbot_add_msg': return `${ind}_chatAdd(${F(b, 'SENDER', 'USER') === 'USER'}, ${S(b, 'TEXT', '""')}, ${S(b, 'TIME', '""')});\n`;
      case 'fast_chatbot_clear': return `${ind}_chatClear();\n`;
      case 'fast_chatbot_send_async': {
        H().handler();
        const q = GEN.tmp('q');
        return `${ind}{\n${ind}    final String ${q} = ${S(b, 'QUERY', '""')};\n${ind}    _chatShowTyping(true);\n${ind}    _handler.postDelayed(new Runnable() {\n${ind}        @Override\n${ind}        public void run() {\n${ind}            _chatShowTyping(false);\n${ind}            _chatAdd(false, "You said: " + ${q}, "");\n${ind}        }\n${ind}    }, (long) Math.max(0, ${N(b, 'DELAY', '600')}));\n${ind}}\n`;
      }
      default: return `${ind}// ${b.type}\n`;
    }
  };
  GEN.stmt.fast_chatbot_typing = (b, ind) => { chatHelpers(); return `${ind}_chatShowTyping(${F(b, 'SHOW', 'TRUE') === 'TRUE'});\n`; };
  GEN.stmt.fast_chatbot_theme = (b, ind) => {
    chatHelpers();
    return `${ind}_chatUserColor = _color(${V(b, 'USER', '"#4B3FD8"')});\n${ind}_chatBotColor = _color(${V(b, 'BOT', '"#EEF2FF"')});\n${ind}if (_chatBox != null) _chatBox.setBackgroundColor(_color(${V(b, 'BG', '"#FFFFFF"')}));\n`;
  };
  GEN.expr.fast_chatbot_count = () => { chatHelpers(); return '_chatCount'; };
  GEN.EXPR_TYPES.fast_chatbot_count = () => 'int';

  // ---- HTTP & JSON
  GEN.stmt.fast_http_async = (b, ind) => {
    GEN.perm('android.permission.INTERNET');
    GEN.helper('http', GEN.HTTP_HELPER);
    const m = F(b, 'METHOD', 'GET');
    const u = GEN.tmp('url'), bd = GEN.tmp('body'), r = GEN.tmp('res'), e = GEN.tmp('err');
    const ok = (b.getFieldValue('OK') || '').trim(), err = (b.getFieldValue('ERR') || '').trim();
    const okCode = ok ? GEN.disparar(ok, [`Integer.parseInt(${r}[0])`, `${r}[1]`], ind + '            ', ['int', 'String']) : '';
    const errCode = err ? GEN.disparar(err, [`String.valueOf(${e}.getMessage())`], ind + '            ', ['String']) : '';
    const corpo = b.getInputTargetBlock('BODY') ? S(b, 'BODY', '""') : 'null';
    return `${ind}{\n${ind}    final String ${u} = ${S(b, 'URL', '""')};\n${ind}    final String ${bd} = ${corpo};\n${ind}    com.google.appinventor.components.runtime.util.AsynchUtil.runAsynchronously(new Runnable() {\n${ind}        @Override\n${ind}        public void run() {\n${ind}            final String[] ${r};\n${ind}            try {\n${ind}                ${r} = _http(${GEN.javaStr(m)}, ${u}, ${bd}, ${GEN.javaStr(F(b, 'CTYPE', 'application/json'))}, 20000);\n${ind}            } catch (final Exception ${e}) {\n${errCode}${ind}                return;\n${ind}            }\n${okCode}${ind}        }\n${ind}    });\n${ind}}\n`;
  };
  GEN.expr.fast_json_get = (b) => {
    GEN.helper('jsonPath', `    private static String _jsonPath(String json, String path) {
        try {
            Object cur = new org.json.JSONTokener(json).nextValue();
            if (path != null && !path.trim().isEmpty()) {
                for (String part : path.split("\\\\.")) {
                    if (cur instanceof org.json.JSONObject) cur = ((org.json.JSONObject) cur).opt(part);
                    else if (cur instanceof org.json.JSONArray) cur = ((org.json.JSONArray) cur).opt(Integer.parseInt(part.trim()));
                    else return "";
                    if (cur == null) return "";
                }
            }
            if (cur == null || cur == org.json.JSONObject.NULL) return "";
            return String.valueOf(cur);
        } catch (Exception e) {
            return "";
        }
    }`);
    return `_jsonPath(${S(b, 'JSON', '"{}"')}, ${S(b, 'PATH', '""')})`;
  };
  GEN.expr.fast_url_encode = (b) => {
    GEN.helper('urlEncode', `    private static String _urlEncode(String s) {
        try { return java.net.URLEncoder.encode(s, "UTF-8"); } catch (Exception e) { return s; }
    }`);
    return `_urlEncode(${S(b, 'TEXT', '""')})`;
  };

  // ---- timers
  function timerHelpers() {
    H().handler();
    GEN.field('_timers', '    private final java.util.HashMap<String, Runnable> _timers = new java.util.HashMap<String, Runnable>();');
    GEN.helper('timerStop', `    private void _timerStop(String id) {
        Runnable r = _timers.remove(id);
        if (r != null) _handler.removeCallbacks(r);
    }

    private void _timerStopAll() {
        for (Runnable r : _timers.values()) _handler.removeCallbacks(r);
        _timers.clear();
    }`);
  }
  GEN.stmt.fast_timer_start = (b, ind) => {
    timerHelpers();
    const id = GEN.tmp('id'), ms = GEN.tmp('ms'), rr = GEN.tmp('timer');
    const rep = F(b, 'REPEAT', 'TRUE') === 'TRUE';
    const ev = (b.getFieldValue('EVENT') || '').trim();
    const fire = ev ? GEN.disparar(ev, [id, 'ticks'], ind + '            ', ['String', 'int']) : '';
    return `${ind}{\n${ind}    final String ${id} = ${S(b, 'ID', '"timer1"')};\n${ind}    final long ${ms} = Math.max(10L, (long) ${N(b, 'INTERVAL', '1000')});\n${ind}    _timerStop(${id});\n${ind}    Runnable ${rr} = new Runnable() {\n${ind}        int ticks = 0;\n${ind}        @Override\n${ind}        public void run() {\n${ind}            ticks++;\n${ind}            ${rep ? `if (_timers.get(${id}) == this) _handler.postDelayed(this, ${ms});` : `_timers.remove(${id});`}\n${fire}${ind}        }\n${ind}    };\n${ind}    _timers.put(${id}, ${rr});\n${ind}    _handler.postDelayed(${rr}, ${ms});\n${ind}}\n`;
  };
  GEN.stmt.fast_timer_stop = (b, ind) => { timerHelpers(); return `${ind}_timerStop(${S(b, 'ID', '"timer1"')});\n`; };
  GEN.stmt.fast_timer_stop_all = (b, ind) => { timerHelpers(); return `${ind}_timerStopAll();\n`; };
  GEN.expr.fast_timer_running = (b) => { timerHelpers(); return `_timers.containsKey(${S(b, 'ID', '"timer1"')})`; };
  GEN.EXPR_TYPES.fast_timer_running = () => 'boolean';
  GEN.stmt.fast_run_later = (b, ind) => {
    H().handler();
    return `${ind}_handler.postDelayed(new Runnable() {\n${ind}    @Override\n${ind}    public void run() {\n${GEN.corpo(b, 'STACK', ind + '        ')}${ind}    }\n${ind}}, (long) Math.max(0, ${N(b, 'MS', '1000')}));\n`;
  };

  // ---- dialogs
  GEN.stmt.fast_dialog_message = (b, ind) => {
    const ok = GEN.tmp('ok'), no = GEN.tmp('cancel'), d = GEN.tmp('dlg');
    const ev = (b.getFieldValue('EVENT') || '').trim();
    const fireOk = ev ? GEN.disparar(ev, [ok], ind + '                ', ['String']) : '';
    const fireNo = ev ? GEN.disparar(ev, [no], ind + '                    ', ['String']) : '';
    return `${ind}{\n${ind}    final String ${ok} = ${S(b, 'OK', '"OK"')};\n${ind}    final String ${no} = ${S(b, 'CANCEL', '""')};\n${ind}    android.app.AlertDialog.Builder ${d} = new android.app.AlertDialog.Builder(${ctxName});\n${ind}    ${d}.setTitle(${S(b, 'TITLE', '""')});\n${ind}    ${d}.setMessage(${S(b, 'MESSAGE', '""')});\n${ind}    ${d}.setCancelable(false);\n${ind}    ${d}.setPositiveButton(${ok}, new android.content.DialogInterface.OnClickListener() {\n${ind}        @Override\n${ind}        public void onClick(android.content.DialogInterface di, int which) {\n${fireOk}${ind}        }\n${ind}    });\n${ind}    if (!${no}.isEmpty()) {\n${ind}        ${d}.setNegativeButton(${no}, new android.content.DialogInterface.OnClickListener() {\n${ind}            @Override\n${ind}            public void onClick(android.content.DialogInterface di, int which) {\n${fireNo}${ind}            }\n${ind}        });\n${ind}    }\n${ind}    ${d}.show();\n${ind}}\n`;
  };
  GEN.stmt.fast_dialog_input = (b, ind) => {
    H().dp();
    const et = GEN.tmp('input'), d = GEN.tmp('dlg');
    const ev = (b.getFieldValue('EVENT') || '').trim();
    const fire = ev ? GEN.disparar(ev, [`${et}.getText().toString()`], ind + '            ', ['String']) : '';
    return `${ind}{\n${ind}    final android.widget.EditText ${et} = new android.widget.EditText(${ctxName});\n${ind}    ${et}.setHint(${S(b, 'HINT', '""')});\n${ind}    ${et}.setSingleLine(true);\n${ind}    android.widget.FrameLayout ${d}Box = new android.widget.FrameLayout(${ctxName});\n${ind}    ${d}Box.setPadding(_dp(20), _dp(8), _dp(20), 0);\n${ind}    ${d}Box.addView(${et});\n${ind}    new android.app.AlertDialog.Builder(${ctxName})\n${ind}        .setTitle(${S(b, 'TITLE', '""')})\n${ind}        .setMessage(${S(b, 'MESSAGE', '""')})\n${ind}        .setView(${d}Box)\n${ind}        .setNegativeButton(android.R.string.cancel, null)\n${ind}        .setPositiveButton(android.R.string.ok, new android.content.DialogInterface.OnClickListener() {\n${ind}        @Override\n${ind}        public void onClick(android.content.DialogInterface di, int which) {\n${fire}${ind}        }\n${ind}    }).show();\n${ind}}\n`;
  };
  GEN.stmt.fast_dialog_choice = (b, ind) => {
    GEN.helper('toStrings', `    private static String[] _strings(Object v) {
        if (v instanceof YailList) {
            YailList l = (YailList) v;
            String[] out = new String[l.size()];
            for (int i = 0; i < l.size(); i++) out[i] = String.valueOf(l.getObject(i));
            return out;
        }
        String s = String.valueOf(v == null ? "" : v).trim();
        if (s.isEmpty()) return new String[0];
        String[] parts = s.split("\\\\s*,\\\\s*");
        return parts;
    }`);
    const arr = GEN.tmp('opts');
    const ev = (b.getFieldValue('EVENT') || '').trim();
    const fire = ev ? GEN.disparar(ev, [`${arr}[which]`, 'which + 1'], ind + '            ', ['String', 'int']) : '';
    return `${ind}{\n${ind}    final String[] ${arr} = _strings(${V(b, 'OPTIONS', '""')});\n${ind}    new android.app.AlertDialog.Builder(${ctxName})\n${ind}        .setTitle(${S(b, 'TITLE', '""')})\n${ind}        .setItems(${arr}, new android.content.DialogInterface.OnClickListener() {\n${ind}        @Override\n${ind}        public void onClick(android.content.DialogInterface di, final int which) {\n${fire}${ind}        }\n${ind}    }).show();\n${ind}}\n`;
  };

  // ---- device extras
  GEN.expr.fast_battery_level = () => { GEN.helper('battery', GEN.BATTERY_HELPER); return '_batteryLevel()'; };
  GEN.EXPR_TYPES.fast_battery_level = () => 'int';
  GEN.stmt.fast_flashlight = (b, ind) => {
    GEN.helper('torch', `    private void _torch(boolean on) {
        if (android.os.Build.VERSION.SDK_INT < 23) return;
        try {
            android.hardware.camera2.CameraManager cm = (android.hardware.camera2.CameraManager) form.$context().getSystemService(android.content.Context.CAMERA_SERVICE);
            for (String id : cm.getCameraIdList()) {
                Boolean flash = cm.getCameraCharacteristics(id).get(android.hardware.camera2.CameraCharacteristics.FLASH_INFO_AVAILABLE);
                if (flash != null && flash) {
                    cm.setTorchMode(id, on);
                    return;
                }
            }
        } catch (Exception e) {
            android.util.Log.e("FastAIX", "Flashlight error: " + e.getMessage());
        }
    }`);
    return `${ind}_torch(${B(b, 'ON', 'true')});\n`;
  };
  GEN.stmt.fast_keep_screen_on = (b, ind) => `${ind}if (${B(b, 'ON', 'true')}) form.$context().getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else form.$context().getWindow().clearFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);\n`;
  GEN.stmt.fast_status_bar_color = (b, ind) => { H().color(); return `${ind}if (android.os.Build.VERSION.SDK_INT >= 21) {\n${ind}    form.$context().getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);\n${ind}    form.$context().getWindow().setStatusBarColor(_color(${V(b, 'COLOR', '"#4B3FD8"')}));\n${ind}}\n`; };
  GEN.stmt.fast_fullscreen = (b, ind) => `${ind}if (${B(b, 'ON', 'true')}) form.$context().getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_FULLSCREEN); else form.$context().getWindow().clearFlags(android.view.WindowManager.LayoutParams.FLAG_FULLSCREEN);\n`;
  GEN.stmt.fast_hide_keyboard = (b, ind) => `${ind}{\n${ind}    android.view.inputmethod.InputMethodManager imm = (android.view.inputmethod.InputMethodManager) form.$context().getSystemService(android.content.Context.INPUT_METHOD_SERVICE);\n${ind}    android.view.View focus = form.$context().getCurrentFocus();\n${ind}    if (focus == null) focus = form.$context().getWindow().getDecorView();\n${ind}    if (imm != null) imm.hideSoftInputFromWindow(focus.getWindowToken(), 0);\n${ind}}\n`;
  GEN.stmt.fast_beep = (b, ind) => {
    H().handler();
    GEN.helper('beep', `    private void _beep(int ms) {
        try {
            final android.media.ToneGenerator tg = new android.media.ToneGenerator(android.media.AudioManager.STREAM_MUSIC, 80);
            tg.startTone(android.media.ToneGenerator.TONE_PROP_BEEP, ms);
            _handler.postDelayed(new Runnable() { @Override public void run() { tg.release(); } }, ms + 200L);
        } catch (Exception e) {}
    }`);
    return `${ind}_beep(${I(b, 'MS', '200')});\n`;
  };
  GEN.expr.fast_app_installed = (b) => {
    GEN.helper('installed', `    private boolean _installed(String pkg) {
        try { form.$context().getPackageManager().getPackageInfo(pkg, 0); return true; } catch (Exception e) { return false; }
    }`);
    return `_installed(${S(b, 'PACKAGE', '""')})`;
  };
  GEN.EXPR_TYPES.fast_app_installed = () => 'boolean';
  function ttsHelpers() {
    GEN.field('_tts', '    private android.speech.tts.TextToSpeech _tts;');
    GEN.field('_ttsReady', '    private boolean _ttsReady = false;');
    GEN.field('_ttsQueue', '    private final java.util.ArrayList<Object[]> _ttsQueue = new java.util.ArrayList<Object[]>();');
    GEN.helper('tts', `    private void _speak(String text, String lang, float rate, float pitch) {
        if (_tts == null) {
            _tts = new android.speech.tts.TextToSpeech(form.$context(), new android.speech.tts.TextToSpeech.OnInitListener() {
                @Override
                public void onInit(int status) {
                    _ttsReady = status == android.speech.tts.TextToSpeech.SUCCESS;
                    for (Object[] q : _ttsQueue) _say((String) q[0], (String) q[1], (Float) q[2], (Float) q[3]);
                    _ttsQueue.clear();
                }
            });
        }
        if (_ttsReady) _say(text, lang, rate, pitch);
        else _ttsQueue.add(new Object[]{ text, lang, rate, pitch });
    }

    private void _say(String text, String lang, float rate, float pitch) {
        if (_tts == null || !_ttsReady) return;
        java.util.Locale loc;
        if (lang == null || lang.trim().isEmpty()) loc = java.util.Locale.getDefault();
        else if (android.os.Build.VERSION.SDK_INT >= 21) loc = java.util.Locale.forLanguageTag(lang.trim());
        else loc = new java.util.Locale(lang.trim().split("[-_]")[0]);
        _tts.setLanguage(loc);
        _tts.setSpeechRate(rate <= 0 ? 1f : rate);
        _tts.setPitch(pitch <= 0 ? 1f : pitch);
        if (android.os.Build.VERSION.SDK_INT >= 21) _tts.speak(text, android.speech.tts.TextToSpeech.QUEUE_ADD, null, "fastaix" + System.nanoTime());
        else _tts.speak(text, android.speech.tts.TextToSpeech.QUEUE_ADD, null);
    }`);
  }
  GEN.stmt.fast_tts_speak = (b, ind) => { ttsHelpers(); return `${ind}_speak(${S(b, 'TEXT', '""')}, ${S(b, 'LANG', '""')}, (float) ${N(b, 'RATE', '1')}, (float) ${N(b, 'PITCH', '1')});\n`; };
  GEN.stmt.fast_tts_stop = (b, ind) => { ttsHelpers(); return `${ind}if (_tts != null) _tts.stop();\n`; };

  // ---- utilities
  GEN.expr.fast_hash = (b) => {
    GEN.helper('hash', `    private static String _hash(String algo, String text) {
        try {
            byte[] d = java.security.MessageDigest.getInstance(algo).digest(text.getBytes("UTF-8"));
            StringBuilder sb = new StringBuilder();
            for (byte x : d) sb.append(String.format("%02x", x & 0xff));
            return sb.toString();
        } catch (Exception e) {
            return "";
        }
    }`);
    const algo = ['SHA-256', 'SHA-1', 'SHA-512', 'MD5'].includes(F(b, 'ALGO')) ? F(b, 'ALGO') : 'SHA-256';
    return `_hash(${GEN.javaStr(algo)}, ${S(b, 'TEXT', '""')})`;
  };
  GEN.expr.fast_uuid = () => 'java.util.UUID.randomUUID().toString()';
  GEN.expr.fast_now_format = (b) => `new java.text.SimpleDateFormat(${S(b, 'PATTERN', '"dd/MM/yyyy HH:mm"')}, java.util.Locale.getDefault()).format(new java.util.Date())`;
  GEN.expr.fast_millis_format = (b) => `new java.text.SimpleDateFormat(${S(b, 'PATTERN', '"dd/MM/yyyy HH:mm"')}, java.util.Locale.getDefault()).format(new java.util.Date((long) ${N(b, 'MILLIS', '0')}))`;
  GEN.expr.fast_now_millis = () => 'System.currentTimeMillis()';
  GEN.EXPR_TYPES.fast_now_millis = () => 'long';
  GEN.expr.fast_number_format = (b) => `String.format(java.util.Locale.US, "%." + Math.max(0, Math.min(10, ${I(b, 'DECIMALS', '2')})) + "f", ${N(b, 'NUM', '0')})`;
  GEN.expr.fast_text_transform = (b) => {
    GEN.helper('textTransform', `    private static String _textOp(String op, String s) {
        if (s == null) return "";
        if (op.equals("REVERSE")) return new StringBuilder(s).reverse().toString();
        String plain = java.text.Normalizer.normalize(s, java.text.Normalizer.Form.NFD).replaceAll("\\\\p{M}", "");
        if (op.equals("NO_ACCENTS")) return plain;
        if (op.equals("SLUG")) return plain.toLowerCase(java.util.Locale.ROOT).replaceAll("[^a-z0-9]+", "-").replaceAll("^-+|-+$", "");
        StringBuilder sb = new StringBuilder();
        boolean up = true;
        for (char ch : s.toCharArray()) {
            sb.append(up ? Character.toUpperCase(ch) : Character.toLowerCase(ch));
            up = Character.isWhitespace(ch);
        }
        return sb.toString();
    }`);
    return `_textOp(${GEN.javaStr(F(b, 'OP', 'REVERSE'))}, ${S(b, 'TEXT', '""')})`;
  };
  GEN.expr.fast_text_count = (b) => {
    GEN.helper('textCount', `    private static int _textCount(String what, String s) {
        if (s == null || s.isEmpty()) return 0;
        if (what.equals("WORDS")) { String t = s.trim(); return t.isEmpty() ? 0 : t.split("\\\\s+").length; }
        if (what.equals("LINES")) return s.split("\\\\r?\\\\n", -1).length;
        if (what.equals("VOWELS")) return java.text.Normalizer.normalize(s, java.text.Normalizer.Form.NFD).replaceAll("\\\\p{M}", "").replaceAll("(?i)[^aeiou]", "").length();
        return s.replaceAll("\\\\s", "").length();
    }`);
    return `_textCount(${GEN.javaStr(F(b, 'WHAT', 'WORDS'))}, ${S(b, 'TEXT', '""')})`;
  };
  GEN.EXPR_TYPES.fast_text_count = () => 'int';
  ['fast_hash', 'fast_uuid', 'fast_now_format', 'fast_millis_format', 'fast_number_format', 'fast_text_transform', 'fast_json_get', 'fast_url_encode', 'fast_dyn_get_text'].forEach((t) => { GEN.EXPR_TYPES[t] = () => 'String'; });
  GEN.EXPR_TYPES.fast_dyn_ids = () => 'YailList';

  // ===========================================================================
  // Registration and toolbox
  // ===========================================================================
  root.registrarBlocosExtrasFastAix = function registrarBlocosExtrasFastAix() {
    if (typeof Blockly === 'undefined' || root._fastAixExtraBlocks) return;
    root._fastAixExtraBlocks = true;
    Blockly.common.defineBlocksWithJsonArray(EXTRA_BLOCKS);
  };

  const NOMES = {
    estado: { en: 'Component State (Fields)', pt: 'Estado do Componente (Campos)', es: 'Estado del Componente (Campos)', hi: 'कंपोनेंट स्टेट (फ़ील्ड)' },
    dinamico: { en: 'Dynamic Components', pt: 'Componentes Dinâmicos', es: 'Componentes Dinámicos', hi: 'डायनेमिक कंपोनेंट' },
    estilo: { en: 'Beautifier (Styles)', pt: 'Embelezador (Estilos)', es: 'Embellecedor (Estilos)', hi: 'ब्यूटीफायर (स्टाइल)' },
    rede: { en: 'HTTP Requests & JSON', pt: 'Requisições HTTP e JSON', es: 'Peticiones HTTP y JSON', hi: 'HTTP अनुरोध और JSON' },
    tempo: { en: 'Timers', pt: 'Temporizadores', es: 'Temporizadores', hi: 'टाइमर' },
    dialogo: { en: 'Dialogs', pt: 'Diálogos', es: 'Diálogos', hi: 'डायलॉग' },
    aparelho: { en: 'Device Extras & Voice', pt: 'Extras do Aparelho e Voz', es: 'Extras del Dispositivo y Voz', hi: 'डिवाइस और आवाज़' },
    util: { en: 'Utilities (Hash, Date, Text)', pt: 'Utilitários (Hash, Data, Texto)', es: 'Utilidades (Hash, Fecha, Texto)', hi: 'यूटिलिटी (हैश, तारीख, टेक्स्ट)' },
  };
  const ICONES = { estado: 'database', dinamico: 'dashboard_customize', estilo: 'palette', rede: 'cloud_sync', tempo: 'timer', dialogo: 'chat_bubble', aparelho: 'phone_android', util: 'construction' };
  root.FASTAIX_CAT_ICONS = root.FASTAIX_CAT_ICONS || {};
  Object.keys(NOMES).forEach((k) => Object.values(NOMES[k]).forEach((n) => { root.FASTAIX_CAT_ICONS[n] = ICONES[k]; }));

  const txt = (t) => ({ shadow: { type: 'text', fields: { TEXT: t } } });
  const num = (n) => ({ shadow: { type: 'math_number', fields: { NUM: n } } });
  const bool = (v) => ({ shadow: { type: 'logic_boolean', fields: { BOOL: v ? 'TRUE' : 'FALSE' } } });
  const comp = () => ({ block: { type: 'fast_function_param_get', fields: { PARAM_NAME: 'arrangement' } } });

  root.categoriasExtrasToolbox = function categoriasExtrasToolbox(lang) {
    const nm = (k) => NOMES[k][lang] || NOMES[k].en;
    return [
      { kind: 'category', name: nm('estado'), colour: CORES.estado, contents: [
        { kind: 'block', type: 'fast_field_declare', inputs: { VALUE: num(0) }, fields: { TYPE: 'int' } },
        { kind: 'block', type: 'fast_field_get' },
        { kind: 'block', type: 'fast_field_set', inputs: { VALUE: num(0) } },
        { kind: 'block', type: 'fast_field_change', inputs: { DELTA: num(1) } },
      ] },
      { kind: 'category', name: nm('dinamico'), colour: CORES.dinamico, contents: [
        { kind: 'block', type: 'fast_dyn_create', inputs: { ID: txt('button1'), TEXT: txt('Click me'), CONTAINER: comp() } },
        { kind: 'block', type: 'fast_dyn_set', inputs: { ID: txt('button1'), VALUE: txt('New text') } },
        { kind: 'block', type: 'fast_dyn_get_text', inputs: { ID: txt('button1') } },
        { kind: 'block', type: 'fast_dyn_is_checked', inputs: { ID: txt('check1') } },
        { kind: 'block', type: 'fast_dyn_exists', inputs: { ID: txt('button1') } },
        { kind: 'block', type: 'fast_dyn_ids' },
        { kind: 'block', type: 'fast_dyn_remove', inputs: { ID: txt('button1') } },
        { kind: 'block', type: 'fast_dyn_clear', inputs: { CONTAINER: comp() } },
        { kind: 'block', type: 'fast_dyn_count', inputs: { CONTAINER: comp() } },
      ] },
      { kind: 'category', name: nm('estilo'), colour: CORES.estilo, contents: [
        { kind: 'block', type: 'fast_style_shape', inputs: { COLOR: txt('#FFFFFF'), RADIUS: num(16), BORDER: num(1), BORDER_COLOR: txt('#E2E8F0') } },
        { kind: 'block', type: 'fast_style_gradient', inputs: { COLOR1: txt('#4B3FD8'), COLOR2: txt('#06B6D4'), RADIUS: num(16) } },
        { kind: 'block', type: 'fast_style_shadow', inputs: { ELEVATION: num(8) } },
        { kind: 'block', type: 'fast_style_spacing', inputs: { PADDING: num(12), MARGIN: num(6) } },
        { kind: 'block', type: 'fast_style_transform', inputs: { ALPHA: num(1), ROTATION: num(0), SCALE: num(1) } },
        { kind: 'block', type: 'fast_style_text', inputs: { SIZE: num(16), COLOR: txt('#0F172A') } },
        { kind: 'block', type: 'fast_style_ripple', inputs: { COLOR: txt('#334B3FD8') } },
        { kind: 'block', type: 'fast_style_animate', inputs: { DURATION: num(400) } },
        { kind: 'block', type: 'fast_color_hex', inputs: { TEXT: txt('#4B3FD8') } },
        { kind: 'block', type: 'fast_color_rgb', inputs: { R: num(75), G: num(63), B: num(216), A: num(255) } },
        { kind: 'block', type: 'fast_color_random' },
      ] },
      { kind: 'category', name: nm('rede'), colour: CORES.rede, contents: [
        { kind: 'block', type: 'fast_http_async', inputs: { URL: txt('https://api.github.com/repos/jewelshkjony/fast-cli/releases/latest') } },
        { kind: 'block', type: 'fast_json_get', inputs: { JSON: txt('{"name":"FAST"}'), PATH: txt('name') } },
        { kind: 'block', type: 'fast_url_encode', inputs: { TEXT: txt('hello world') } },
      ] },
      { kind: 'category', name: nm('tempo'), colour: CORES.tempo, contents: [
        { kind: 'block', type: 'fast_timer_start', inputs: { ID: txt('timer1'), INTERVAL: num(1000) } },
        { kind: 'block', type: 'fast_timer_stop', inputs: { ID: txt('timer1') } },
        { kind: 'block', type: 'fast_timer_stop_all' },
        { kind: 'block', type: 'fast_timer_running', inputs: { ID: txt('timer1') } },
        { kind: 'block', type: 'fast_run_later', inputs: { MS: num(1000) } },
      ] },
      { kind: 'category', name: nm('dialogo'), colour: CORES.dialogo, contents: [
        { kind: 'block', type: 'fast_dialog_message', inputs: { TITLE: txt('Hello'), MESSAGE: txt('Do you want to continue?'), OK: txt('Yes'), CANCEL: txt('No') } },
        { kind: 'block', type: 'fast_dialog_input', inputs: { TITLE: txt('Your name'), MESSAGE: txt('Type your name'), HINT: txt('Name') } },
        { kind: 'block', type: 'fast_dialog_choice', inputs: { TITLE: txt('Pick one'), OPTIONS: txt('Red, Green, Blue') } },
      ] },
      { kind: 'category', name: nm('aparelho'), colour: CORES.aparelho, contents: [
        { kind: 'block', type: 'fast_battery_level' },
        { kind: 'block', type: 'fast_flashlight', inputs: { ON: bool(true) } },
        { kind: 'block', type: 'fast_keep_screen_on', inputs: { ON: bool(true) } },
        { kind: 'block', type: 'fast_status_bar_color', inputs: { COLOR: txt('#4B3FD8') } },
        { kind: 'block', type: 'fast_fullscreen', inputs: { ON: bool(true) } },
        { kind: 'block', type: 'fast_hide_keyboard' },
        { kind: 'block', type: 'fast_beep', inputs: { MS: num(200) } },
        { kind: 'block', type: 'fast_app_installed', inputs: { PACKAGE: txt('com.whatsapp') } },
        { kind: 'block', type: 'fast_tts_speak', inputs: { TEXT: txt('Hello from FastAIX'), LANG: txt('en-US'), RATE: num(1), PITCH: num(1) } },
        { kind: 'block', type: 'fast_tts_stop' },
      ] },
      { kind: 'category', name: nm('util'), colour: CORES.util, contents: [
        { kind: 'block', type: 'fast_hash', inputs: { TEXT: txt('hello') } },
        { kind: 'block', type: 'fast_uuid' },
        { kind: 'block', type: 'fast_now_format', inputs: { PATTERN: txt('dd/MM/yyyy HH:mm') } },
        { kind: 'block', type: 'fast_millis_format', inputs: { PATTERN: txt('HH:mm:ss') } },
        { kind: 'block', type: 'fast_now_millis' },
        { kind: 'block', type: 'fast_number_format', inputs: { NUM: num(3.14159), DECIMALS: num(2) } },
        { kind: 'block', type: 'fast_text_transform', inputs: { TEXT: txt('hello world') } },
        { kind: 'block', type: 'fast_text_count', inputs: { TEXT: txt('one two three') } },
      ] },
    ];
  };
  root.FASTAIX_CHAT_EXTRA_TOOLBOX = [
    { kind: 'block', type: 'fast_chatbot_typing' },
    { kind: 'block', type: 'fast_chatbot_theme', inputs: { USER: txt('#4B3FD8'), BOT: txt('#EEF2FF'), BG: txt('#FFFFFF') } },
    { kind: 'block', type: 'fast_chatbot_count' },
  ];
})(typeof window !== 'undefined' ? window : globalThis);
