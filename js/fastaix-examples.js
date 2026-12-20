/*
 * FastAIX Studio - block examples.
 *
 * Every example is a complete Blockly workspace: the Java you see is generated
 * from the blocks, so you can change any block and build again. Each example is
 * compiled with FAST-CLI by tests/build-examples.js before a release.
 *
 * Examples are written with the small helpers below (fn, ev, field, ...), which
 * return the same JSON that Blockly.serialization.workspaces.save() produces.
 * Author: Francisco Iago Lira Passos.
 */
(function (root) {
  'use strict';

  // ---------------------------------------------------------------------------
  // Tiny DSL that writes Blockly JSON
  // ---------------------------------------------------------------------------
  const b = (type, fields, inputs, extraState) => {
    const o = { type };
    if (fields && Object.keys(fields).length) o.fields = fields;
    if (inputs && Object.keys(inputs).length) {
      o.inputs = {};
      Object.keys(inputs).forEach((k) => { if (inputs[k]) o.inputs[k] = inputs[k].block ? { block: inputs[k].block } : inputs[k]; });
    }
    if (extraState) o.extraState = extraState;
    return { block: o };
  };
  const T = (t) => b('text', { TEXT: String(t) });
  const N = (n) => b('math_number', { NUM: n });
  const TRUE = () => b('logic_boolean', { BOOL: 'TRUE' });
  const FALSE = () => b('logic_boolean', { BOOL: 'FALSE' });
  const P = (name) => b('fast_function_param_get', { PARAM_NAME: name });
  const F = (name) => b('fast_field_get', { NAME: name });
  const seq = (...stmts) => {
    const list = stmts.flat().filter(Boolean).map((s) => JSON.parse(JSON.stringify(s)));
    for (let i = list.length - 2; i >= 0; i--) {
      let last = list[i].block;
      while (last.next) last = last.next.block;
      last.next = { block: list[i + 1].block };
    }
    return list[0] || null;
  };
  const arg = (name, type) => b('fast_event_param_spec', { PARAM_NAME: name, PARAM_TYPE: type || 'String' });
  const withArgs = (prefix, args, inputs) => { (args || []).forEach((a, i) => { inputs[prefix + i] = arg(a[0], a[1]); }); return inputs; };

  // top-level blocks (plain objects, not wrapped)
  const fn = (name, desc, args, body) => b('fast_function_void', { NAME: name, DESC: desc }, withArgs('ARG', args, { STACK: seq(body || []) }), { args: (args || []).length }).block;
  const fnr = (name, ret, desc, args, body, value) => b('fast_function_return', { NAME: name, RETURN_TYPE: ret, DESC: desc }, withArgs('ARG', args, { STACK: seq(body || []), RETURN_VAL: value }), { args: (args || []).length }).block;
  const ev = (name, desc, params, body) => b('fast_event_def', { NAME: name, DESC: desc }, withArgs('PARAM', params, { STACK: seq(body || []) }), { params: (params || []).length }).block;
  const field = (name, type, init, opts) => {
    opts = opts || {};
    return b('fast_field_declare', { NAME: name, TYPE: type, PROP: !!opts.prop, DESIGNER: !!opts.designer, DESC: opts.desc || name }, { VALUE: init }).block;
  };
  const propGet = (name, type, value) => b('fast_property_getter', { NAME: name, TYPE: type }, { VALUE: value }).block;
  const onInit = (body) => b('fast_lifecycle_initialize', {}, { STACK: seq(body) }).block;
  const onLifecycle = (evt, body) => b('fast_lifecycle_listener', { EVENT: evt }, { STACK: seq(body) }).block;

  // statements
  const set = (name, v) => b('fast_field_set', { NAME: name }, { VALUE: v });
  const change = (name, d) => b('fast_field_change', { NAME: name }, { DELTA: d });
  const fire = (name, ...args) => {
    const inputs = {};
    args.forEach((a, i) => { inputs['PARAM' + i] = a; });
    return b('fast_dispatch_event_varargs', { NAME: name }, inputs, { params: args.length });
  };
  const iff = (cond, then, other) => b('fast_if_mutator_block', {}, { IF0: cond, DO0: seq(then || []), ELSE: other ? seq(other) : null }, { elseif: 0, else: other ? 1 : 0 });
  const toast = (msg) => b('fast_toast', { IS_LONG: false }, { MESSAGE: msg });
  const raw = (code) => b('fast_custom_java_raw', { CODE: code });

  // values
  const join = (...parts) => {
    const inputs = {};
    parts.forEach((p, i) => { inputs['ADD' + i] = typeof p === 'string' ? T(p) : p; });
    return b('fast_text_join_mutator_block', {}, inputs, { items: parts.length });
  };
  const cmp = (a, op, c) => b('logic_compare', { OP: op }, { A: a, B: c });
  const math = (a, op, c) => b('math_arithmetic', { OP: op }, { A: a, B: c });
  const and = (a, c) => b('logic_operation', { OP: 'AND' }, { A: a, B: c });
  const or = (a, c) => b('logic_operation', { OP: 'OR' }, { A: a, B: c });
  const not = (a) => b('logic_negate', {}, { BOOL: a });
  const expr = (code, type) => b('fast_custom_expression_raw', { TYPE: type || 'Object' }, { EXPR: T(code) });
  const fmt = (n, d) => b('fast_number_format', {}, { NUM: n, DECIMALS: N(d) });
  const now = (pattern) => b('fast_now_format', {}, { PATTERN: T(pattern) });
  const regex = (text, pattern) => b('fast_text_regex_match', {}, { TEXT: text, PATTERN: T(pattern) });
  const jget = (json, path) => b('fast_json_get', {}, { JSON: json, PATH: typeof path === 'string' ? T(path) : path });

  const workspace = (blocks) => ({ blocks: { languageVersion: 0, blocks: blocks.map((x) => (x && x.block ? x.block : x)).map((x, i) => Object.assign({ x: 30 + (i % 3) * 460, y: 30 + Math.floor(i / 3) * 320 }, x)) } });

  // ---------------------------------------------------------------------------
  // Examples
  // ---------------------------------------------------------------------------
  const CATS = {
    ui: { en: 'Interface & Dynamic Components', pt: 'Interface e Componentes Dinâmicos', es: 'Interfaz y Componentes Dinámicos', hi: 'इंटरफ़ेस और डायनेमिक कंपोनेंट' },
    style: { en: 'Beautifier & Animation', pt: 'Embelezador e Animação', es: 'Embellecedor y Animación', hi: 'ब्यूटीफायर और एनिमेशन' },
    net: { en: 'Internet & Data', pt: 'Internet e Dados', es: 'Internet y Datos', hi: 'इंटरनेट और डेटा' },
    device: { en: 'Device & Hardware', pt: 'Aparelho e Hardware', es: 'Dispositivo y Hardware', hi: 'डिवाइस और हार्डवेयर' },
    time: { en: 'Time & Timers', pt: 'Tempo e Temporizadores', es: 'Tiempo y Temporizadores', hi: 'समय और टाइमर' },
    tools: { en: 'Text, Math & Security', pt: 'Texto, Matemática e Segurança', es: 'Texto, Matemáticas y Seguridad', hi: 'टेक्स्ट, गणित और सुरक्षा' },
    games: { en: 'Games & Learning', pt: 'Jogos e Aprendizado', es: 'Juegos y Aprendizaje', hi: 'गेम और सीखना' },
  };

  const VC = ['arrangement', 'AndroidViewComponent'];
  const COMP = ['component', 'Object'];
  const EX = [];
  const add = (o) => EX.push(o);

  // ===== Interface & Dynamic Components =====
  add({
    id: 'DynamicComponents', cat: 'ui', icon: 'dashboard_customize', pacote: 'com.fastaix.dynamiccomponents',
    desc: { en: 'Creates Buttons, Labels, TextBoxes, CheckBoxes, Switches and Images at run time inside any arrangement, changes and removes them by id.', pt: 'Cria Botões, Legendas, Caixas de texto, Caixas de seleção, Interruptores e Imagens durante a execução dentro de qualquer organização, e muda ou remove cada um pelo id.' },
    howto: { en: 'Put a VerticalScrollArrangement on the screen and pass it to AddButton. Use the ComponentClicked event to know which id was clicked.', pt: 'Coloque uma VerticalScrollArrangement na tela e passe para AddButton. O evento ComponentClicked diz qual id foi clicado.' },
    blocks: [
      fn('AddButton', 'Adds a button with this id and text to the arrangement.', [VC, ['id', 'String'], ['text', 'String']], [
        b('fast_dyn_create', { KIND: 'Button', EVENT: 'ComponentClicked' }, { ID: P('id'), TEXT: P('text'), CONTAINER: P('arrangement') }),
      ]),
      fn('AddLabel', 'Adds a text label.', [VC, ['id', 'String'], ['text', 'String']], [
        b('fast_dyn_create', { KIND: 'Label', EVENT: 'ComponentClicked' }, { ID: P('id'), TEXT: P('text'), CONTAINER: P('arrangement') }),
      ]),
      fn('AddTextBox', 'Adds a text box with a hint.', [VC, ['id', 'String'], ['hint', 'String']], [
        b('fast_dyn_create', { KIND: 'TextBox', EVENT: '' }, { ID: P('id'), TEXT: P('hint'), CONTAINER: P('arrangement') }),
      ]),
      fn('AddCheckBox', 'Adds a check box.', [VC, ['id', 'String'], ['text', 'String']], [
        b('fast_dyn_create', { KIND: 'CheckBox', EVENT: 'ComponentClicked' }, { ID: P('id'), TEXT: P('text'), CONTAINER: P('arrangement') }),
      ]),
      fn('AddSwitch', 'Adds an on/off switch.', [VC, ['id', 'String'], ['text', 'String']], [
        b('fast_dyn_create', { KIND: 'Switch', EVENT: 'ComponentClicked' }, { ID: P('id'), TEXT: P('text'), CONTAINER: P('arrangement') }),
      ]),
      fn('AddImage', 'Adds an image from a URL or an asset name.', [VC, ['id', 'String'], ['source', 'String']], [
        b('fast_dyn_create', { KIND: 'Image', EVENT: 'ComponentClicked' }, { ID: P('id'), TEXT: P('source'), CONTAINER: P('arrangement') }),
      ]),
      fn('AddDivider', 'Adds a thin line.', [VC, ['id', 'String']], [
        b('fast_dyn_create', { KIND: 'Divider', EVENT: '' }, { ID: P('id'), TEXT: T(''), CONTAINER: P('arrangement') }),
      ]),
      fn('SetText', 'Changes the text of a component.', [['id', 'String'], ['text', 'String']], [b('fast_dyn_set', { PROP: 'Text' }, { ID: P('id'), VALUE: P('text') })]),
      fn('SetVisible', 'Shows or hides a component.', [['id', 'String'], ['visible', 'boolean']], [b('fast_dyn_set', { PROP: 'Visible' }, { ID: P('id'), VALUE: P('visible') })]),
      fn('SetEnabled', 'Enables or disables a component.', [['id', 'String'], ['enabled', 'boolean']], [b('fast_dyn_set', { PROP: 'Enabled' }, { ID: P('id'), VALUE: P('enabled') })]),
      fn('SetTextColor', 'Text color of a component.', [['id', 'String'], ['color', 'int']], [b('fast_dyn_set', { PROP: 'TextColor' }, { ID: P('id'), VALUE: P('color') })]),
      fn('SetBackgroundColor', 'Background color of a component.', [['id', 'String'], ['color', 'int']], [b('fast_dyn_set', { PROP: 'BackgroundColor' }, { ID: P('id'), VALUE: P('color') })]),
      fn('SetSize', 'Width and height in dp (-1 fills, -2 automatic).', [['id', 'String'], ['width', 'int'], ['height', 'int']], [
        b('fast_dyn_set', { PROP: 'Width' }, { ID: P('id'), VALUE: P('width') }),
        b('fast_dyn_set', { PROP: 'Height' }, { ID: P('id'), VALUE: P('height') }),
      ]),
      fnr('GetText', 'String', 'Text of a component (what the user typed in a TextBox).', [['id', 'String']], [], b('fast_dyn_get_text', {}, { ID: P('id') })),
      fnr('IsChecked', 'boolean', 'True when a CheckBox or Switch is on.', [['id', 'String']], [], b('fast_dyn_is_checked', {}, { ID: P('id') })),
      fnr('Exists', 'boolean', 'True when a component with this id exists.', [['id', 'String']], [], b('fast_dyn_exists', {}, { ID: P('id') })),
      fnr('AllIds', 'YailList', 'List of all ids.', [], [], b('fast_dyn_ids')),
      fnr('Count', 'int', 'Number of views inside the arrangement.', [VC], [], b('fast_dyn_count', {}, { CONTAINER: P('arrangement') })),
      fn('Remove', 'Removes one component.', [['id', 'String']], [b('fast_dyn_remove', {}, { ID: P('id') })]),
      fn('RemoveAll', 'Removes every view inside the arrangement.', [VC], [b('fast_dyn_clear', {}, { CONTAINER: P('arrangement') })]),
      ev('ComponentClicked', 'A dynamic component was clicked.', [['id', 'String']]),
    ],
  });

  add({
    id: 'DynamicForm', cat: 'ui', icon: 'assignment', pacote: 'com.fastaix.dynamicform',
    desc: { en: 'Builds a sign-up form at run time (name, e-mail, password, terms) and validates it with one call.', pt: 'Monta um formulário de cadastro durante a execução (nome, e-mail, senha, termos) e valida tudo com uma chamada.' },
    howto: { en: 'Call BuildForm with a VerticalArrangement. When the user taps Send, FormSubmitted gives the values, or FormInvalid says what is wrong.', pt: 'Chame BuildForm com uma VerticalArrangement. Ao tocar em Enviar, FormSubmitted entrega os valores, ou FormInvalid diz o que está errado.' },
    blocks: [
      fn('BuildForm', 'Creates the form inside the arrangement.', [VC, ['title', 'String']], [
        b('fast_dyn_clear', {}, { CONTAINER: P('arrangement') }),
        b('fast_dyn_create', { KIND: 'Label', EVENT: '' }, { ID: T('title'), TEXT: P('title'), CONTAINER: P('arrangement') }),
        b('fast_style_text', { BOLD: true, FONT: 'sans-serif-medium' }, { COMP: T('title'), SIZE: N(22), COLOR: T('#1E1B4B') }),
        b('fast_dyn_create', { KIND: 'TextBox', EVENT: '' }, { ID: T('name'), TEXT: T('Your name'), CONTAINER: P('arrangement') }),
        b('fast_dyn_create', { KIND: 'TextBox', EVENT: '' }, { ID: T('email'), TEXT: T('E-mail'), CONTAINER: P('arrangement') }),
        b('fast_dyn_create', { KIND: 'PasswordTextBox', EVENT: '' }, { ID: T('password'), TEXT: T('Password (8+ characters)'), CONTAINER: P('arrangement') }),
        b('fast_dyn_create', { KIND: 'CheckBox', EVENT: '' }, { ID: T('terms'), TEXT: T('I accept the terms'), CONTAINER: P('arrangement') }),
        b('fast_dyn_create', { KIND: 'Button', EVENT: 'SendClicked' }, { ID: T('send'), TEXT: T('Send'), CONTAINER: P('arrangement') }),
        b('fast_style_shape', {}, { COMP: T('send'), COLOR: T('#4B3FD8'), RADIUS: N(24), BORDER: N(0), BORDER_COLOR: T('#00000000') }),
        b('fast_style_text', { BOLD: true, FONT: 'default' }, { COMP: T('send'), SIZE: N(16), COLOR: T('#FFFFFF') }),
      ]),
      ev('SendClicked', 'Internal: the Send button was tapped (the form is checked here).', [['id', 'String']], [
        iff(cmp(b('fast_text_trim', {}, { TEXT: b('fast_dyn_get_text', {}, { ID: T('name') }) }), 'EQ', T('')), [fire('FormInvalid', T('name'), T('Type your name.'))], [
          iff(not(regex(b('fast_dyn_get_text', {}, { ID: T('email') }), '^[\\w.+-]+@[\\w-]+\\.[\\w.-]+$')), [fire('FormInvalid', T('email'), T('Type a valid e-mail.'))], [
            iff(cmp(b('text_length', {}, { VALUE: b('fast_dyn_get_text', {}, { ID: T('password') }) }), 'LT', N(8)), [fire('FormInvalid', T('password'), T('The password needs 8 characters or more.'))], [
              iff(not(b('fast_dyn_is_checked', {}, { ID: T('terms') })), [fire('FormInvalid', T('terms'), T('Accept the terms to continue.'))], [
                fire('FormSubmitted', b('fast_dyn_get_text', {}, { ID: T('name') }), b('fast_dyn_get_text', {}, { ID: T('email') })),
              ]),
            ]),
          ]),
        ]),
      ]),
      ev('FormSubmitted', 'Everything is valid.', [['name', 'String'], ['email', 'String']]),
      ev('FormInvalid', 'A field is not valid. Shows which one and why.', [['field', 'String'], ['message', 'String']], [
        b('fast_style_animate', { ANIM: 'SHAKE' }, { COMP: P('field'), DURATION: N(400) }),
      ]),
    ],
  });

  add({
    id: 'ChatbotUI', cat: 'ui', icon: 'smart_toy', pacote: 'com.fastaix.chatbotui',
    desc: { en: 'Turns a VerticalArrangement or HorizontalArrangement into a chat screen with bubbles, time, typing indicator and colors. Connect it to any AI or web API.', pt: 'Transforma uma VerticalArrangement ou HorizontalArrangement em uma tela de chat com balões, horário, indicador de digitação e cores. Ligue a qualquer IA ou API.' },
    howto: { en: 'Initialize with a VerticalScrollArrangement. Call SendUserMessage with the TextBox text. In MessageSent, ask your AI (Web component), then call AddBotReply with the answer.', pt: 'Inicialize com uma VerticalScrollArrangement. Chame SendUserMessage com o texto da TextBox. Em MessageSent, pergunte à sua IA (componente Web) e chame AddBotReply com a resposta.' },
    blocks: [
      fn('Initialize', 'Uses this arrangement (vertical or horizontal) as the chat area.', [VC], [b('fast_chatbot_init', { AUTOSCROLL: true }, { CONTAINER: P('arrangement') })]),
      fn('SetColors', 'Colors of the user bubble, bot bubble and background.', [['userBubble', 'int'], ['botBubble', 'int'], ['background', 'int']], [
        b('fast_chatbot_theme', {}, { USER: P('userBubble'), BOT: P('botBubble'), BG: P('background') }),
      ]),
      fn('SendUserMessage', 'Shows the user message, the typing indicator and fires MessageSent.', [['message', 'String']], [
        iff(cmp(b('fast_text_trim', {}, { TEXT: P('message') }), 'NEQ', T('')), [
          b('fast_chatbot_add_msg', { SENDER: 'USER' }, { TEXT: P('message'), TIME: now('HH:mm') }),
          b('fast_chatbot_typing', { SHOW: 'TRUE' }),
          fire('MessageSent', P('message')),
        ]),
      ]),
      fn('AddBotReply', 'Hides the typing indicator and shows the bot answer.', [['reply', 'String']], [
        b('fast_chatbot_typing', { SHOW: 'FALSE' }),
        b('fast_chatbot_add_msg', { SENDER: 'BOT' }, { TEXT: P('reply'), TIME: now('HH:mm') }),
        fire('BotReplied', P('reply')),
      ]),
      fn('ShowTyping', 'Shows or hides "typing...".', [['show', 'boolean']], [
        iff(P('show'), [b('fast_chatbot_typing', { SHOW: 'TRUE' })], [b('fast_chatbot_typing', { SHOW: 'FALSE' })]),
      ]),
      fn('Clear', 'Removes all messages.', [], [b('fast_chatbot_clear')]),
      fnr('MessageCount', 'int', 'Number of messages on screen.', [], [], b('fast_chatbot_count')),
      ev('MessageSent', 'The user sent a message. Ask your AI here.', [['message', 'String']]),
      ev('BotReplied', 'The bot answer is on the screen.', [['reply', 'String']]),
    ],
  });

  add({
    id: 'CardList', cat: 'ui', icon: 'view_agenda', pacote: 'com.fastaix.cardlist',
    desc: { en: 'Shows a list of Material cards (title and subtitle) with rounded corners, shadow and ripple, created from your data.', pt: 'Mostra uma lista de cartões Material (título e subtítulo) com cantos arredondados, sombra e toque animado, criados a partir dos seus dados.' },
    howto: { en: 'Call AddCard for each item, passing a VerticalScrollArrangement. CardClicked gives the id of the card.', pt: 'Chame AddCard para cada item, passando uma VerticalScrollArrangement. CardClicked dá o id do cartão.' },
    blocks: [
      fn('AddCard', 'Adds a card with a title and a subtitle.', [VC, ['id', 'String'], ['title', 'String'], ['subtitle', 'String']], [
        b('fast_dyn_create', { KIND: 'Label', EVENT: 'CardClicked' }, { ID: P('id'), TEXT: join(P('title'), '\n', P('subtitle')), CONTAINER: P('arrangement') }),
        b('fast_dyn_set', { PROP: 'Width' }, { ID: P('id'), VALUE: N(-1) }),
        b('fast_style_shape', {}, { COMP: P('id'), COLOR: T('#FFFFFF'), RADIUS: N(16), BORDER: N(1), BORDER_COLOR: T('#E2E8F0') }),
        b('fast_style_spacing', {}, { COMP: P('id'), PADDING: N(16), MARGIN: N(8) }),
        b('fast_style_text', { BOLD: false, FONT: 'sans-serif' }, { COMP: P('id'), SIZE: N(15), COLOR: T('#0F172A') }),
        b('fast_style_shadow', {}, { COMP: P('id'), ELEVATION: N(4) }),
        b('fast_style_ripple', {}, { COMP: P('id'), COLOR: T('#334B3FD8') }),
        b('fast_style_animate', { ANIM: 'SLIDE_UP' }, { COMP: P('id'), DURATION: N(350) }),
      ]),
      fn('RemoveCard', 'Removes a card.', [['id', 'String']], [b('fast_dyn_remove', {}, { ID: P('id') })]),
      fn('Clear', 'Removes all cards.', [VC], [b('fast_dyn_clear', {}, { CONTAINER: P('arrangement') })]),
      ev('CardClicked', 'A card was tapped.', [['id', 'String']], [b('fast_style_animate', { ANIM: 'PULSE' }, { COMP: P('id'), DURATION: N(240) })]),
    ],
  });

  // ===== Beautifier & Animation =====
  add({
    id: 'Beautifier', cat: 'style', icon: 'palette', pacote: 'com.fastaix.beautifier',
    desc: { en: 'Beautifies any visible component: rounded corners, borders, gradients, shadows, padding, text style, ripple and transparency.', pt: 'Embeleza qualquer componente visível: cantos arredondados, bordas, degradês, sombras, espaçamento, estilo do texto, toque animado e transparência.' },
    howto: { en: 'Pass any Button, Label, TextBox, Image or arrangement. Colors can be App Inventor colors or text like "#4B3FD8".', pt: 'Passe qualquer Botão, Legenda, Caixa de texto, Imagem ou organização. As cores podem ser do App Inventor ou texto como "#4B3FD8".' },
    blocks: [
      fn('RoundCorners', 'Rounded background with a color.', [COMP, ['color', 'Object'], ['radius', 'double']], [
        b('fast_style_shape', {}, { COMP: P('component'), COLOR: P('color'), RADIUS: P('radius'), BORDER: N(0), BORDER_COLOR: T('#00000000') }),
      ]),
      fn('RoundedWithBorder', 'Rounded background with a border.', [COMP, ['color', 'Object'], ['radius', 'double'], ['borderWidth', 'double'], ['borderColor', 'Object']], [
        b('fast_style_shape', {}, { COMP: P('component'), COLOR: P('color'), RADIUS: P('radius'), BORDER: P('borderWidth'), BORDER_COLOR: P('borderColor') }),
      ]),
      fn('Gradient', 'Gradient from top to bottom.', [COMP, ['startColor', 'Object'], ['endColor', 'Object'], ['radius', 'double']], [
        b('fast_style_gradient', { ORIENT: 'TOP_BOTTOM' }, { COMP: P('component'), COLOR1: P('startColor'), COLOR2: P('endColor'), RADIUS: P('radius') }),
      ]),
      fn('HorizontalGradient', 'Gradient from left to right.', [COMP, ['startColor', 'Object'], ['endColor', 'Object'], ['radius', 'double']], [
        b('fast_style_gradient', { ORIENT: 'LEFT_RIGHT' }, { COMP: P('component'), COLOR1: P('startColor'), COLOR2: P('endColor'), RADIUS: P('radius') }),
      ]),
      fn('Shadow', 'Material shadow (elevation in dp).', [COMP, ['elevation', 'double']], [b('fast_style_shadow', {}, { COMP: P('component'), ELEVATION: P('elevation') })]),
      fn('Padding', 'Inner space and outer margin in dp.', [COMP, ['padding', 'double'], ['margin', 'double']], [b('fast_style_spacing', {}, { COMP: P('component'), PADDING: P('padding'), MARGIN: P('margin') })]),
      fn('TextStyle', 'Text size, color and bold.', [COMP, ['size', 'double'], ['color', 'Object'], ['bold', 'boolean']], [
        iff(P('bold'),
          [b('fast_style_text', { BOLD: true, FONT: 'default' }, { COMP: P('component'), SIZE: P('size'), COLOR: P('color') })],
          [b('fast_style_text', { BOLD: false, FONT: 'default' }, { COMP: P('component'), SIZE: P('size'), COLOR: P('color') })]),
      ]),
      fn('MonospaceText', 'Uses a code-style font.', [COMP], [b('fast_style_text', { BOLD: false, FONT: 'monospace' }, { COMP: P('component'), SIZE: N(0), COLOR: T('#0F172A') })]),
      fn('Ripple', 'Touch ripple effect.', [COMP, ['color', 'Object']], [b('fast_style_ripple', {}, { COMP: P('component'), COLOR: P('color') })]),
      fn('Opacity', 'Transparency from 0 (invisible) to 1.', [COMP, ['opacity', 'double']], [b('fast_style_transform', {}, { COMP: P('component'), ALPHA: P('opacity'), ROTATION: N(0), SCALE: N(1) })]),
      fn('Rotate', 'Rotation in degrees.', [COMP, ['degrees', 'double']], [b('fast_style_transform', {}, { COMP: P('component'), ALPHA: N(1), ROTATION: P('degrees'), SCALE: N(1) })]),
      fn('MakeCard', 'White card: rounded corners, light border, shadow and padding.', [COMP], [
        b('fast_style_shape', {}, { COMP: P('component'), COLOR: T('#FFFFFF'), RADIUS: N(16), BORDER: N(1), BORDER_COLOR: T('#E2E8F0') }),
        b('fast_style_shadow', {}, { COMP: P('component'), ELEVATION: N(6) }),
        b('fast_style_spacing', {}, { COMP: P('component'), PADDING: N(14), MARGIN: N(8) }),
      ]),
      fn('MakePillButton', 'Round colored button with white bold text and ripple.', [COMP, ['color', 'Object']], [
        b('fast_style_shape', {}, { COMP: P('component'), COLOR: P('color'), RADIUS: N(28), BORDER: N(0), BORDER_COLOR: T('#00000000') }),
        b('fast_style_text', { BOLD: true, FONT: 'sans-serif-medium' }, { COMP: P('component'), SIZE: N(16), COLOR: T('#FFFFFF') }),
        b('fast_style_ripple', {}, { COMP: P('component'), COLOR: T('#55FFFFFF') }),
        b('fast_style_shadow', {}, { COMP: P('component'), ELEVATION: N(3) }),
      ]),
    ],
  });

  add({
    id: 'Animations', cat: 'style', icon: 'animation', pacote: 'com.fastaix.animations',
    desc: { en: 'Seven ready animations for any visible component: fade in, fade out, pulse, shake, slide up, spin and bounce.', pt: 'Sete animações prontas para qualquer componente visível: aparecer, sumir, pulsar, tremer, subir, girar e quicar.' },
    howto: { en: 'Pass the component and the duration in milliseconds. Shake is great for a wrong answer, Pulse for a like button.', pt: 'Passe o componente e a duração em milissegundos. Tremer é ótimo para resposta errada, Pulsar para um botão de curtir.' },
    blocks: [
      ['FadeIn', 'FADE_IN', 'Makes the component appear.'], ['FadeOut', 'FADE_OUT', 'Makes the component disappear.'], ['Pulse', 'PULSE', 'Grows and shrinks once.'],
      ['Shake', 'SHAKE', 'Shakes left and right.'], ['SlideUp', 'SLIDE_UP', 'Slides up while appearing.'], ['Spin', 'SPIN', 'Turns 360 degrees.'], ['Bounce', 'BOUNCE', 'Falls and bounces.'],
    ].map(([n, a, d]) => fn(n, d, [COMP, ['durationMs', 'int']], [b('fast_style_animate', { ANIM: a }, { COMP: P('component'), DURATION: P('durationMs') })])),
  });

  add({
    id: 'ColorTools', cat: 'style', icon: 'colorize', pacote: 'com.fastaix.colortools',
    desc: { en: 'Color helpers: hex text to color, RGB, random pleasant colors, status bar color and full screen.', pt: 'Ajudantes de cor: texto hex para cor, RGB, cores aleatórias bonitas, cor da barra de status e tela cheia.' },
    howto: { en: 'Use FromHex("#FF5722") wherever App Inventor asks for a color.', pt: 'Use FromHex("#FF5722") onde o App Inventor pedir uma cor.' },
    blocks: [
      fnr('FromHex', 'int', 'Color from text like "#4B3FD8", "#804B3FD8" or "red".', [['hex', 'String']], [], b('fast_color_hex', {}, { TEXT: P('hex') })),
      fnr('FromRGB', 'int', 'Color from red, green, blue and alpha (0-255).', [['red', 'int'], ['green', 'int'], ['blue', 'int'], ['alpha', 'int']], [], b('fast_color_rgb', {}, { R: P('red'), G: P('green'), B: P('blue'), A: P('alpha') })),
      fnr('RandomColor', 'int', 'A random bright color.', [], [], b('fast_color_random')),
      fn('SetStatusBarColor', 'Color of the top system bar.', [['color', 'Object']], [b('fast_status_bar_color', {}, { COLOR: P('color') })]),
      fn('FullScreen', 'Hides or shows the status bar.', [['on', 'boolean']], [b('fast_fullscreen', {}, { ON: P('on') })]),
    ],
  });

  // ===== Internet & Data =====
  add({
    id: 'HttpClient', cat: 'net', icon: 'cloud_sync', pacote: 'com.fastaix.httpclient',
    desc: { en: 'GET, POST, PUT and DELETE requests in the background with JSON bodies, plus a JSON reader by path.', pt: 'Requisições GET, POST, PUT e DELETE em segundo plano com corpo JSON, e um leitor de JSON por caminho.' },
    howto: { en: 'Call Get(url). GotResponse gives the status code and the body. Use JsonValue(body, "data.0.name") to read values.', pt: 'Chame Get(url). GotResponse dá o código e o corpo. Use JsonValue(body, "data.0.name") para ler valores.' },
    blocks: [
      fn('Get', 'GET request.', [['url', 'String']], [b('fast_http_async', { METHOD: 'GET', CTYPE: 'application/json', OK: 'GotResponse', ERR: 'RequestFailed' }, { URL: P('url') })]),
      fn('PostJson', 'POST request with a JSON body.', [['url', 'String'], ['json', 'String']], [b('fast_http_async', { METHOD: 'POST', CTYPE: 'application/json', OK: 'GotResponse', ERR: 'RequestFailed' }, { URL: P('url'), BODY: P('json') })]),
      fn('PutJson', 'PUT request with a JSON body.', [['url', 'String'], ['json', 'String']], [b('fast_http_async', { METHOD: 'PUT', CTYPE: 'application/json', OK: 'GotResponse', ERR: 'RequestFailed' }, { URL: P('url'), BODY: P('json') })]),
      fn('Delete', 'DELETE request.', [['url', 'String']], [b('fast_http_async', { METHOD: 'DELETE', CTYPE: 'application/json', OK: 'GotResponse', ERR: 'RequestFailed' }, { URL: P('url') })]),
      fnr('JsonValue', 'String', 'Reads a value from JSON by path, like "items.0.name".', [['json', 'String'], ['path', 'String']], [], jget(P('json'), P('path'))),
      fnr('UrlEncode', 'String', 'Encodes text for a URL.', [['text', 'String']], [], b('fast_url_encode', {}, { TEXT: P('text') })),
      fnr('IsOnline', 'boolean', 'True when the phone has internet.', [], [], b('fast_is_network_available')),
      ev('GotResponse', 'The server answered.', [['code', 'int'], ['body', 'String']]),
      ev('RequestFailed', 'No answer (no internet, wrong address or timeout).', [['message', 'String']]),
    ],
  });

  add({
    id: 'WeatherNow', cat: 'net', icon: 'partly_cloudy_day', pacote: 'com.fastaix.weathernow',
    desc: { en: 'Current temperature and wind for any place, from the free Open-Meteo API (no key needed).', pt: 'Temperatura e vento atuais de qualquer lugar, pela API gratuita Open-Meteo (sem chave).' },
    howto: { en: 'Call GetWeather(latitude, longitude), for example -3.73 and -38.52. WeatherReceived gives temperature (°C), wind (km/h) and a weather code.', pt: 'Chame GetWeather(latitude, longitude), por exemplo -3.73 e -38.52. WeatherReceived dá temperatura (°C), vento (km/h) e o código do tempo.' },
    blocks: [
      fn('GetWeather', 'Asks Open-Meteo for the current weather.', [['latitude', 'double'], ['longitude', 'double']], [
        b('fast_http_async', { METHOD: 'GET', CTYPE: 'application/json', OK: 'RawResponse', ERR: 'WeatherFailed' }, {
          URL: join('https://api.open-meteo.com/v1/forecast?current_weather=true&latitude=', P('latitude'), '&longitude=', P('longitude')),
        }),
      ]),
      ev('RawResponse', 'Internal: the API answered (parsed here into WeatherReceived).', [['code', 'int'], ['body', 'String']], [
        iff(cmp(P('code'), 'EQ', N(200)),
          [fire('WeatherReceived', jget(P('body'), 'current_weather.temperature'), jget(P('body'), 'current_weather.windspeed'), jget(P('body'), 'current_weather.weathercode'))],
          [fire('WeatherFailed', join('HTTP ', P('code')))]),
      ]),
      ev('WeatherReceived', 'Current weather.', [['temperature', 'double'], ['windSpeed', 'double'], ['weatherCode', 'int']]),
      ev('WeatherFailed', 'The weather could not be loaded.', [['message', 'String']]),
    ],
  });

  add({
    id: 'FastCliVersion', cat: 'net', icon: 'new_releases', pacote: 'com.fastaix.fastcliversion',
    desc: { en: 'Checks the newest FAST-CLI release on GitHub and tells its version and date.', pt: 'Consulta a versão mais nova do FAST-CLI no GitHub e informa a versão e a data.' },
    howto: { en: 'Call CheckLatest. LatestVersion gives the tag (like v8.5.0) and the publish date.', pt: 'Chame CheckLatest. LatestVersion dá a versão (como v8.5.0) e a data de publicação.' },
    blocks: [
      fn('CheckLatest', 'Asks GitHub for the latest FAST-CLI release.', [], [
        b('fast_http_async', { METHOD: 'GET', CTYPE: 'application/json', OK: 'RawResponse', ERR: 'CheckFailed' }, { URL: T('https://api.github.com/repos/jewelshkjony/fast-cli/releases/latest') }),
      ]),
      ev('RawResponse', 'Internal: GitHub answered.', [['code', 'int'], ['body', 'String']], [
        iff(cmp(P('code'), 'EQ', N(200)),
          [fire('LatestVersion', jget(P('body'), 'tag_name'), b('fast_text_substring', {}, { TEXT: jget(P('body'), 'published_at'), FROM: N(0), TO: N(10) }))],
          [fire('CheckFailed', join('HTTP ', P('code')))]),
      ]),
      ev('LatestVersion', 'Newest FAST-CLI version.', [['tag', 'String'], ['date', 'String']]),
      ev('CheckFailed', 'GitHub did not answer.', [['message', 'String']]),
    ],
  });

  add({
    id: 'JsonTools', cat: 'net', icon: 'data_object', pacote: 'com.fastaix.jsontools',
    desc: { en: 'Converts JSON text to App Inventor lists and dictionaries and back, and reads values by path.', pt: 'Converte texto JSON em listas e dicionários do App Inventor e vice-versa, e lê valores por caminho.' },
    howto: { en: 'ToDictionary gives a dictionary you can use with the Dictionary blocks. Get reads one value without converting.', pt: 'ToDictionary dá um dicionário para usar com os blocos de Dicionário. Get lê um valor sem converter.' },
    blocks: [
      fnr('Get', 'String', 'Value at a path like "user.address.city" or "items.0".', [['json', 'String'], ['path', 'String']], [], jget(P('json'), P('path'))),
      fnr('ToList', 'YailList', 'JSON array text to a list.', [['json', 'String']], [], b('fast_yail_json_to_list', {}, { JSON: P('json') })),
      fnr('ToDictionary', 'YailDictionary', 'JSON object text to a dictionary.', [['json', 'String']], [], b('fast_yail_json_to_dict', {}, { JSON: P('json') })),
      fnr('ListToJson', 'String', 'A list as JSON text.', [['list', 'YailList']], [], b('fast_yail_list_to_json', {}, { LIST: P('list') })),
      fnr('DictionaryToJson', 'String', 'A dictionary as JSON text.', [['dictionary', 'YailDictionary']], [], b('fast_yail_dict_to_json', {}, { DICT: P('dictionary') })),
      fnr('IsValid', 'boolean', 'True when the text is valid JSON.', [['json', 'String']], [], cmp(expr('looksLikeJson(json)', 'boolean'), 'EQ', TRUE())),
      raw('private static boolean looksLikeJson(String s) { try { Object o = new org.json.JSONTokener(s).nextValue(); return o instanceof org.json.JSONObject || o instanceof org.json.JSONArray; } catch (Exception e) { return false; } }'),
    ],
  });

  add({
    id: 'LocalStorage', cat: 'net', icon: 'save', pacote: 'com.fastaix.localstorage',
    desc: { en: 'Saves values that survive closing the app (key/value) and reads or writes private text files.', pt: 'Guarda valores que continuam depois de fechar o app (chave/valor) e lê ou grava arquivos de texto privados.' },
    howto: { en: 'Save("score", "120") and later Load("score", "0").', pt: 'Save("score", "120") e depois Load("score", "0").' },
    blocks: [
      fn('Save', 'Saves a value for a key.', [['key', 'String'], ['value', 'String']], [b('fast_shared_prefs_set', {}, { KEY: P('key'), VAL: P('value') })]),
      fnr('Load', 'String', 'Reads the value of a key (or the default).', [['key', 'String'], ['defaultValue', 'String']], [], b('fast_shared_prefs_get', {}, { KEY: P('key'), DEF: P('defaultValue') })),
      fn('WriteFile', 'Writes a private text file.', [['fileName', 'String'], ['text', 'String']], [b('fast_android_file_write_private', {}, { FILENAME: P('fileName'), CONTENT: P('text') })]),
      fnr('ReadFile', 'String', 'Reads a private text file ("" when missing).', [['fileName', 'String']], [], b('fast_android_file_read_private', {}, { FILENAME: P('fileName') })),
      fnr('DeleteFile', 'boolean', 'Deletes a private file.', [['fileName', 'String']], [], b('fast_android_file_delete', {}, { FILENAME: P('fileName') })),
    ],
  });

  // ===== Device & Hardware =====
  add({
    id: 'DeviceInfo', cat: 'device', icon: 'smartphone', pacote: 'com.fastaix.deviceinfo',
    desc: { en: 'Model, maker, Android version, battery level, charging, temperature and screen size.', pt: 'Modelo, fabricante, versão do Android, bateria, carregando, temperatura e tamanho da tela.' },
    howto: { en: 'Read the properties at any time, for example in Screen.Initialize.', pt: 'Leia as propriedades quando quiser, por exemplo no Screen.Initialize.' },
    blocks: [
      propGet('Model', 'String', b('fast_device_info', { INFO: 'Build.MODEL' })),
      propGet('Manufacturer', 'String', b('fast_device_info', { INFO: 'Build.MANUFACTURER' })),
      propGet('AndroidVersion', 'String', b('fast_device_info', { INFO: 'Build.VERSION.RELEASE' })),
      propGet('ApiLevel', 'int', b('fast_device_info', { INFO: 'Build.VERSION.SDK_INT' })),
      propGet('BatteryLevel', 'int', b('fast_battery_level')),
      propGet('IsCharging', 'boolean', b('fast_android_power_is_charging')),
      propGet('BatteryTemperature', 'double', b('fast_android_battery_temp')),
      propGet('ScreenWidth', 'int', b('fast_android_screen_dimen', { DIMEN: 'WIDTH' })),
      propGet('ScreenHeight', 'int', b('fast_android_screen_dimen', { DIMEN: 'HEIGHT' })),
      propGet('ScreenDpi', 'int', b('fast_android_screen_dimen', { DIMEN: 'DPI' })),
      fnr('Summary', 'String', 'All the device data in one line.', [], [], join(b('fast_device_info', { INFO: 'Build.MANUFACTURER' }), ' ', b('fast_device_info', { INFO: 'Build.MODEL' }), ', Android ', b('fast_device_info', { INFO: 'Build.VERSION.RELEASE' }), ', battery ', b('fast_battery_level'), '%')),
    ],
  });

  add({
    id: 'Flashlight', cat: 'device', icon: 'flashlight_on', pacote: 'com.fastaix.flashlight',
    desc: { en: 'Turns the camera flash on and off, with a toggle and a property that tells if it is on.', pt: 'Liga e desliga o flash da câmera, com alternar e uma propriedade que diz se está ligado.' },
    howto: { en: 'Call Toggle from a button. Works on Android 6 or newer.', pt: 'Chame Toggle num botão. Funciona no Android 6 ou mais novo.' },
    blocks: [
      field('IsOn', 'boolean', FALSE(), { prop: true, desc: 'True while the flashlight is on.' }),
      fn('TurnOn', 'Turns the flashlight on.', [], [b('fast_flashlight', {}, { ON: TRUE() }), set('IsOn', TRUE()), fire('Changed', TRUE())]),
      fn('TurnOff', 'Turns the flashlight off.', [], [b('fast_flashlight', {}, { ON: FALSE() }), set('IsOn', FALSE()), fire('Changed', FALSE())]),
      fn('Toggle', 'Switches on or off.', [], [
        set('IsOn', not(F('IsOn'))),
        b('fast_flashlight', {}, { ON: F('IsOn') }),
        fire('Changed', F('IsOn')),
      ]),
      onLifecycle('onPause', [b('fast_flashlight', {}, { ON: FALSE() }), set('IsOn', FALSE())]),
      ev('Changed', 'The flashlight was turned on or off.', [['on', 'boolean']]),
    ],
  });

  add({
    id: 'Haptics', cat: 'device', icon: 'vibration', pacote: 'com.fastaix.haptics',
    desc: { en: 'Vibration, beeps and patterns for feedback in games and forms.', pt: 'Vibração, bipes e padrões para dar retorno em jogos e formulários.' },
    howto: { en: 'Call Success after a right answer and Error after a wrong one.', pt: 'Chame Success depois de uma resposta certa e Error depois de uma errada.' },
    blocks: [
      fn('Vibrate', 'Vibrates for some milliseconds.', [['milliseconds', 'int']], [b('fast_vibrate', {}, { MS: P('milliseconds') })]),
      fn('Beep', 'Plays a beep.', [['milliseconds', 'int']], [b('fast_beep', {}, { MS: P('milliseconds') })]),
      fn('Success', 'Short vibration and beep.', [], [b('fast_vibrate', {}, { MS: N(60) }), b('fast_beep', {}, { MS: N(120) })]),
      fn('Error', 'Two strong vibrations.', [], [
        b('fast_vibrate', {}, { MS: N(180) }),
        b('fast_run_later', {}, { MS: N(300), STACK: b('fast_vibrate', {}, { MS: N(180) }) }),
      ]),
      fn('Heartbeat', 'Vibrates like a heartbeat.', [], [
        b('fast_vibrate', {}, { MS: N(70) }),
        b('fast_run_later', {}, { MS: N(220), STACK: b('fast_vibrate', {}, { MS: N(110) }) }),
      ]),
    ],
  });

  add({
    id: 'TextToSpeech', cat: 'device', icon: 'record_voice_over', pacote: 'com.fastaix.texttospeech',
    desc: { en: 'Reads text aloud in any language the phone supports, with speed and pitch.', pt: 'Lê texto em voz alta em qualquer língua que o celular tenha, com velocidade e tom.' },
    howto: { en: 'Speak("Olá!", "pt-BR"). Use SpeakWith to change speed and pitch (1 is normal).', pt: 'Speak("Olá!", "pt-BR"). Use SpeakWith para mudar velocidade e tom (1 é normal).' },
    blocks: [
      fn('Speak', 'Says the text in a language like "en-US" or "pt-BR".', [['text', 'String'], ['language', 'String']], [b('fast_tts_speak', {}, { TEXT: P('text'), LANG: P('language'), RATE: N(1), PITCH: N(1) })]),
      fn('SpeakWith', 'Says the text with speed and pitch.', [['text', 'String'], ['language', 'String'], ['speed', 'double'], ['pitch', 'double']], [
        b('fast_tts_speak', {}, { TEXT: P('text'), LANG: P('language'), RATE: P('speed'), PITCH: P('pitch') }),
      ]),
      fn('Stop', 'Stops speaking.', [], [b('fast_tts_stop')]),
    ],
  });

  add({
    id: 'ScreenTools', cat: 'device', icon: 'brightness_6', pacote: 'com.fastaix.screentools',
    desc: { en: 'Keeps the screen on, changes brightness, goes full screen and hides the keyboard.', pt: 'Mantém a tela ligada, muda o brilho, deixa em tela cheia e esconde o teclado.' },
    howto: { en: 'KeepScreenOn(true) is useful for timers and reading apps.', pt: 'KeepScreenOn(true) é útil em temporizadores e apps de leitura.' },
    blocks: [
      fn('KeepScreenOn', 'Keeps the screen on while the app is open.', [['on', 'boolean']], [b('fast_keep_screen_on', {}, { ON: P('on') })]),
      fn('SetBrightness', 'Brightness of this screen, from 0.01 to 1.', [['value', 'double']], [b('fast_android_screen_brightness', {}, { VAL: P('value') })]),
      fn('FullScreen', 'Hides or shows the status bar.', [['on', 'boolean']], [b('fast_fullscreen', {}, { ON: P('on') })]),
      fn('HideKeyboard', 'Closes the keyboard.', [], [b('fast_hide_keyboard')]),
      fn('SetStatusBarColor', 'Color of the status bar.', [['color', 'Object']], [b('fast_status_bar_color', {}, { COLOR: P('color') })]),
    ],
  });

  add({
    id: 'ShareAndOpen', cat: 'device', icon: 'share', pacote: 'com.fastaix.shareandopen',
    desc: { en: 'Shares text, opens web pages, writes e-mails, opens other apps and checks if an app is installed.', pt: 'Compartilha texto, abre páginas, escreve e-mails, abre outros apps e vê se um app está instalado.' },
    howto: { en: 'ShareText("Look at this!", "Share with").', pt: 'ShareText("Veja isto!", "Compartilhar com").' },
    blocks: [
      fn('ShareText', 'Opens the share menu.', [['text', 'String'], ['title', 'String']], [b('fast_android_intent_share_text', {}, { TEXT: P('text'), TITLE: P('title') })]),
      fn('OpenUrl', 'Opens a web page.', [['url', 'String']], [b('fast_android_intent_open_url', {}, { URL: P('url') })]),
      fn('SendEmail', 'Opens the e-mail app with the message filled in.', [['to', 'String'], ['subject', 'String'], ['body', 'String']], [b('fast_android_intent_send_email', {}, { TO: P('to'), SUBJECT: P('subject'), BODY: P('body') })]),
      fn('OpenApp', 'Opens another installed app by package name.', [['packageName', 'String']], [b('fast_android_intent_launch_app', {}, { PACKAGE: P('packageName') })]),
      fnr('IsInstalled', 'boolean', 'True when the app is installed.', [['packageName', 'String']], [], b('fast_app_installed', {}, { PACKAGE: P('packageName') })),
      fn('CopyToClipboard', 'Copies text.', [['text', 'String']], [b('fast_clipboard_set', {}, { TEXT: P('text') }), toast(T('Copied'))]),
      fnr('PasteFromClipboard', 'String', 'Text in the clipboard.', [], [], b('fast_clipboard_get')),
    ],
  });

  add({
    id: 'Notifications', cat: 'device', icon: 'notifications_active', pacote: 'com.fastaix.notifications',
    desc: { en: 'Shows system notifications that open your app when tapped, and asks for the notification permission on Android 13+.', pt: 'Mostra notificações do sistema que abrem o app ao tocar, e pede a permissão de notificação no Android 13+.' },
    howto: { en: 'Call AskPermission once (Android 13+), then Notify(1, "Title", "Text").', pt: 'Chame AskPermission uma vez (Android 13+) e depois Notify(1, "Título", "Texto").' },
    blocks: [
      fn('AskPermission', 'Asks for permission to show notifications (Android 13+).', [], [b('fast_android_permission_request', { PERM: 'android.permission.POST_NOTIFICATIONS' })]),
      fnr('HasPermission', 'boolean', 'True when notifications are allowed.', [], [], b('fast_android_permission_check', { PERM: 'android.permission.POST_NOTIFICATIONS' })),
      fn('Notify', 'Shows a notification.', [['id', 'int'], ['title', 'String'], ['text', 'String']], [b('fast_android_notif_send', { CHANNEL_ID: 'fastaix_alerts' }, { ID: P('id'), TITLE: P('title'), MESSAGE: P('text') })]),
      fn('Cancel', 'Removes a notification.', [['id', 'int']], [b('fast_android_notif_cancel', {}, { ID: P('id') })]),
    ],
  });

  add({
    id: 'ShakeDetector', cat: 'device', icon: 'screen_rotation', pacote: 'com.fastaix.shakedetector',
    desc: { en: 'Detects when the phone is shaken (accelerometer) with an adjustable sensitivity.', pt: 'Detecta quando o celular é sacudido (acelerômetro) com sensibilidade ajustável.' },
    howto: { en: 'Call Start. Shaken fires with the force. Raise Sensitivity to need a stronger shake.', pt: 'Chame Start. Shaken dispara com a força. Aumente Sensitivity para exigir uma sacudida mais forte.' },
    blocks: [
      field('Sensitivity', 'double', N(14), { prop: true, designer: true, desc: 'Force needed to count as a shake (12 to 25).' }),
      field('LastShake', 'long', N(0)),
      fn('Start', 'Starts listening to the accelerometer.', [], [b('fast_android_sensor_start', { TYPE: 'Sensor.TYPE_ACCELEROMETER', DELAY: 'SensorManager.SENSOR_DELAY_GAME' })]),
      fn('Stop', 'Stops listening.', [], [b('fast_android_sensor_stop')]),
      b('fast_android_sensor_event', {}, {
        STACK: seq(
          iff(and(
            cmp(b('fast_math_sqrt', {}, { NUM: math(math(math(b('variables_get', { VAR: { id: 'vx' } }), 'MULTIPLY', b('variables_get', { VAR: { id: 'vx' } })), 'ADD', math(b('variables_get', { VAR: { id: 'vy' } }), 'MULTIPLY', b('variables_get', { VAR: { id: 'vy' } }))), 'ADD', math(b('variables_get', { VAR: { id: 'vz' } }), 'MULTIPLY', b('variables_get', { VAR: { id: 'vz' } }))) }), 'GT', F('Sensitivity')),
            cmp(math(b('fast_now_millis'), 'MINUS', F('LastShake')), 'GT', N(800))), [
            set('LastShake', b('fast_now_millis')),
            fire('Shaken', b('fast_math_sqrt', {}, { NUM: math(math(math(b('variables_get', { VAR: { id: 'vx' } }), 'MULTIPLY', b('variables_get', { VAR: { id: 'vx' } })), 'ADD', math(b('variables_get', { VAR: { id: 'vy' } }), 'MULTIPLY', b('variables_get', { VAR: { id: 'vy' } }))), 'ADD', math(b('variables_get', { VAR: { id: 'vz' } }), 'MULTIPLY', b('variables_get', { VAR: { id: 'vz' } }))) })),
          ])),
      }).block,
      onLifecycle('onPause', [b('fast_android_sensor_stop')]),
      ev('Shaken', 'The phone was shaken.', [['force', 'double']]),
    ],
    variables: [{ name: 'valX', id: 'vx' }, { name: 'valY', id: 'vy' }, { name: 'valZ', id: 'vz' }],
  });

  add({
    id: 'MusicPlayer', cat: 'device', icon: 'music_note', pacote: 'com.fastaix.musicplayer',
    desc: { en: 'Plays audio from a URL or an asset and stops it, stopping automatically when the app closes.', pt: 'Toca áudio de uma URL ou de um asset e para, parando sozinho quando o app fecha.' },
    howto: { en: 'Play("https://example.com/song.mp3").', pt: 'Play("https://exemplo.com/musica.mp3").' },
    blocks: [
      fn('Play', 'Plays audio from a URL or an asset file.', [['source', 'String']], [b('fast_android_media_play', {}, { URI: P('source') })]),
      fn('Stop', 'Stops the audio.', [], [b('fast_android_media_stop')]),
      onLifecycle('onDestroy', [b('fast_android_media_stop')]),
    ],
  });

  // ===== Time & Timers =====
  add({
    id: 'Stopwatch', cat: 'time', icon: 'timer', pacote: 'com.fastaix.stopwatch',
    desc: { en: 'A stopwatch with start, pause, reset and a tick every second (mm:ss text).', pt: 'Um cronômetro com iniciar, pausar, zerar e um aviso a cada segundo (texto mm:ss).' },
    howto: { en: 'Start, then show the Tick text in a Label.', pt: 'Start, e mostre o texto do Tick numa Label.' },
    blocks: [
      field('Seconds', 'int', N(0), { prop: true, desc: 'Seconds counted so far.' }),
      fn('Start', 'Starts or continues counting.', [], [b('fast_timer_start', { REPEAT: true, EVENT: 'InternalTick' }, { ID: T('stopwatch'), INTERVAL: N(1000) })]),
      fn('Pause', 'Pauses.', [], [b('fast_timer_stop', {}, { ID: T('stopwatch') })]),
      fn('Reset', 'Stops and goes back to zero.', [], [b('fast_timer_stop', {}, { ID: T('stopwatch') }), set('Seconds', N(0)), fire('Tick', N(0), T('00:00'))]),
      fnr('IsRunning', 'boolean', 'True while counting.', [], [], b('fast_timer_running', {}, { ID: T('stopwatch') })),
      fnr('Format', 'String', 'Seconds as mm:ss.', [['seconds', 'int']], [], expr('String.format(java.util.Locale.US, "%02d:%02d", seconds / 60, seconds % 60)', 'String')),
      ev('InternalTick', 'Internal: one second passed.', [['id', 'String'], ['ticks', 'int']], [
        change('Seconds', N(1)),
        fire('Tick', F('Seconds'), expr('String.format(java.util.Locale.US, "%02d:%02d", this.Seconds / 60, this.Seconds % 60)', 'String')),
      ]),
      ev('Tick', 'Every second.', [['seconds', 'int'], ['text', 'String']]),
    ],
  });

  add({
    id: 'Countdown', cat: 'time', icon: 'hourglass_bottom', pacote: 'com.fastaix.countdown',
    desc: { en: 'Counts down from any number of seconds, ticks every second and fires Finished at zero.', pt: 'Conta para trás a partir de qualquer número de segundos, avisa a cada segundo e dispara Finished no zero.' },
    howto: { en: 'Start(60) for one minute. Use Finished to play a sound.', pt: 'Start(60) para um minuto. Use Finished para tocar um som.' },
    blocks: [
      field('Remaining', 'int', N(0), { prop: true, desc: 'Seconds left.' }),
      fn('Start', 'Starts counting down.', [['seconds', 'int']], [
        set('Remaining', P('seconds')),
        fire('Tick', F('Remaining')),
        b('fast_timer_start', { REPEAT: true, EVENT: 'InternalTick' }, { ID: T('countdown'), INTERVAL: N(1000) }),
      ]),
      fn('Pause', 'Pauses.', [], [b('fast_timer_stop', {}, { ID: T('countdown') })]),
      fn('Resume', 'Continues after a pause.', [], [iff(cmp(F('Remaining'), 'GT', N(0)), [b('fast_timer_start', { REPEAT: true, EVENT: 'InternalTick' }, { ID: T('countdown'), INTERVAL: N(1000) })])]),
      ev('InternalTick', 'Internal: one second passed.', [['id', 'String'], ['ticks', 'int']], [
        change('Remaining', N(-1)),
        fire('Tick', F('Remaining')),
        iff(cmp(F('Remaining'), 'LTE', N(0)), [b('fast_timer_stop', {}, { ID: T('countdown') }), fire('Finished')]),
      ]),
      ev('Tick', 'Every second, with the seconds left.', [['remaining', 'int']]),
      ev('Finished', 'Time is over.', []),
    ],
  });

  add({
    id: 'Scheduler', cat: 'time', icon: 'schedule', pacote: 'com.fastaix.scheduler',
    desc: { en: 'Many named timers at once: one-time or repeating, with stop, stop all and "is running".', pt: 'Vários temporizadores com nome ao mesmo tempo: uma vez ou repetindo, com parar, parar todos e "está rodando".' },
    howto: { en: 'Every("autosave", 30000) and handle Fired. Each timer has its own id.', pt: 'Every("autosave", 30000) e trate Fired. Cada temporizador tem seu id.' },
    blocks: [
      fn('Every', 'Repeats every interval (ms).', [['id', 'String'], ['intervalMs', 'int']], [b('fast_timer_start', { REPEAT: true, EVENT: 'Fired' }, { ID: P('id'), INTERVAL: P('intervalMs') })]),
      fn('Once', 'Fires once after a delay (ms).', [['id', 'String'], ['delayMs', 'int']], [b('fast_timer_start', { REPEAT: false, EVENT: 'Fired' }, { ID: P('id'), INTERVAL: P('delayMs') })]),
      fn('Cancel', 'Stops one timer.', [['id', 'String']], [b('fast_timer_stop', {}, { ID: P('id') })]),
      fn('CancelAll', 'Stops every timer.', [], [b('fast_timer_stop_all')]),
      fnr('IsRunning', 'boolean', 'True while the timer runs.', [['id', 'String']], [], b('fast_timer_running', {}, { ID: P('id') })),
      onLifecycle('onDestroy', [b('fast_timer_stop_all')]),
      ev('Fired', 'A timer fired. ticks counts how many times.', [['id', 'String'], ['ticks', 'int']]),
    ],
  });

  add({
    id: 'DateTime', cat: 'time', icon: 'calendar_month', pacote: 'com.fastaix.datetime',
    desc: { en: 'Current date and time with any pattern, milliseconds formatting, and days between two dates.', pt: 'Data e hora atuais em qualquer formato, formatação de milissegundos e dias entre duas datas.' },
    howto: { en: 'Now("dd/MM/yyyy HH:mm"). DaysBetween uses dates like "2026-12-25".', pt: 'Now("dd/MM/yyyy HH:mm"). DaysBetween usa datas como "2026-12-25".' },
    blocks: [
      fnr('Now', 'String', 'Current date/time with a pattern.', [['pattern', 'String']], [], b('fast_now_format', {}, { PATTERN: P('pattern') })),
      fnr('NowMillis', 'long', 'Milliseconds since 1970.', [], [], b('fast_now_millis')),
      fnr('FormatMillis', 'String', 'Formats milliseconds with a pattern.', [['millis', 'long'], ['pattern', 'String']], [], b('fast_millis_format', {}, { MILLIS: P('millis'), PATTERN: P('pattern') })),
      fnr('DaysBetween', 'int', 'Days from one date to another (yyyy-MM-dd).', [['fromDate', 'String'], ['toDate', 'String']], [], expr('daysBetween(fromDate, toDate)', 'int')),
      raw('private static int daysBetween(String a, String b) { try { java.text.SimpleDateFormat f = new java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.US); f.setTimeZone(java.util.TimeZone.getTimeZone("UTC")); return (int) Math.round((f.parse(b).getTime() - f.parse(a).getTime()) / 86400000.0); } catch (Exception e) { return 0; } }'),
      fnr('Greeting', 'String', 'Good morning, afternoon or evening by the clock.', [], [], expr('greeting()', 'String')),
      raw('private static String greeting() { int h = java.util.Calendar.getInstance().get(java.util.Calendar.HOUR_OF_DAY); return h < 12 ? "Good morning" : (h < 18 ? "Good afternoon" : "Good evening"); }'),
    ],
  });

  // ===== Dialogs (ui) =====
  add({
    id: 'Dialogs', cat: 'ui', icon: 'chat_bubble', pacote: 'com.fastaix.dialogs',
    desc: { en: 'Material dialogs: message, yes/no question, text input and list choice, all with events.', pt: 'Diálogos Material: mensagem, pergunta sim/não, digitar texto e escolher da lista, todos com eventos.' },
    howto: { en: 'Confirm("Delete?", "This cannot be undone.", "Delete", "Cancel") and check the choice in Answered.', pt: 'Confirm("Apagar?", "Não dá para desfazer.", "Apagar", "Cancelar") e veja a escolha em Answered.' },
    blocks: [
      fn('Message', 'Shows a message with an OK button.', [['title', 'String'], ['message', 'String']], [b('fast_dialog_message', { EVENT: 'Answered' }, { TITLE: P('title'), MESSAGE: P('message'), OK: T('OK'), CANCEL: T('') })]),
      fn('Confirm', 'Asks a question with two buttons.', [['title', 'String'], ['message', 'String'], ['yesText', 'String'], ['noText', 'String']], [
        b('fast_dialog_message', { EVENT: 'Answered' }, { TITLE: P('title'), MESSAGE: P('message'), OK: P('yesText'), CANCEL: P('noText') }),
      ]),
      fn('AskText', 'Asks the user to type something.', [['title', 'String'], ['message', 'String'], ['hint', 'String']], [b('fast_dialog_input', { EVENT: 'TextEntered' }, { TITLE: P('title'), MESSAGE: P('message'), HINT: P('hint') })]),
      fn('Choose', 'Shows a list to choose from (list or "a, b, c").', [['title', 'String'], ['options', 'Object']], [b('fast_dialog_choice', { EVENT: 'OptionChosen' }, { TITLE: P('title'), OPTIONS: P('options') })]),
      fn('Toast', 'Shows a short message at the bottom.', [['message', 'String']], [toast(P('message'))]),
      ev('Answered', 'A button was pressed (its text).', [['choice', 'String']]),
      ev('TextEntered', 'The user typed and pressed OK.', [['text', 'String']]),
      ev('OptionChosen', 'An option was chosen (index starts at 1).', [['choice', 'String'], ['index', 'int']]),
    ],
  });

  // ===== Text, Math & Security =====
  add({
    id: 'TextTools', cat: 'tools', icon: 'text_fields', pacote: 'com.fastaix.texttools',
    desc: { en: 'Reverse, capitalize, remove accents, slug, count words/vowels/lines and replace.', pt: 'Inverter, iniciais maiúsculas, tirar acentos, slug, contar palavras/vogais/linhas e substituir.' },
    howto: { en: 'RemoveAccents("ação") gives "acao".', pt: 'RemoveAccents("ação") dá "acao".' },
    blocks: [
      ['Reverse', 'REVERSE', 'Text backwards.'], ['Capitalize', 'CAPITALIZE', 'First letter of each word in upper case.'], ['RemoveAccents', 'NO_ACCENTS', 'Removes accents.'], ['Slug', 'SLUG', 'Text for URLs: "Olá Mundo" -> "ola-mundo".'],
    ].map(([n, op, d]) => fnr(n, 'String', d, [['text', 'String']], [], b('fast_text_transform', { OP: op }, { TEXT: P('text') }))).concat([
      ['CountWords', 'WORDS'], ['CountVowels', 'VOWELS'], ['CountLines', 'LINES'], ['CountLetters', 'CHARS'],
    ].map(([n, w]) => fnr(n, 'int', 'Counts ' + w.toLowerCase() + '.', [['text', 'String']], [], b('fast_text_count', { WHAT: w }, { TEXT: P('text') })))).concat([
      fnr('ReplaceAll', 'String', 'Replaces every occurrence.', [['text', 'String'], ['find', 'String'], ['replaceWith', 'String']], [], b('fast_text_replace', {}, { TEXT: P('text'), TARGET: P('find'), REPL: P('replaceWith') })),
      fnr('Upper', 'String', 'UPPER CASE.', [['text', 'String']], [], b('fast_text_case', { CASE: 'UPPER' }, { TEXT: P('text') })),
      fnr('Lower', 'String', 'lower case.', [['text', 'String']], [], b('fast_text_case', { CASE: 'LOWER' }, { TEXT: P('text') })),
    ]),
  });

  add({
    id: 'Validator', cat: 'tools', icon: 'verified', pacote: 'com.fastaix.validator',
    desc: { en: 'Checks e-mails, phone numbers, strong passwords, numbers and URLs with ready rules.', pt: 'Confere e-mails, telefones, senhas fortes, números e URLs com regras prontas.' },
    howto: { en: 'IsEmail(TextBox1.Text) returns true or false. PasswordScore gives 0 to 4.', pt: 'IsEmail(TextBox1.Text) devolve verdadeiro ou falso. PasswordScore dá de 0 a 4.' },
    blocks: [
      fnr('IsEmail', 'boolean', 'Valid e-mail address.', [['text', 'String']], [], regex(P('text'), '^[\\w.+-]+@[\\w-]+\\.[\\w.-]+$')),
      fnr('IsPhone', 'boolean', 'Phone with 8 to 15 digits (spaces, dashes and + allowed).', [['text', 'String']], [], regex(P('text'), '^\\+?[0-9 ()-]{8,20}$')),
      fnr('IsNumber', 'boolean', 'Whole or decimal number.', [['text', 'String']], [], regex(P('text'), '^-?\\d+([.,]\\d+)?$')),
      fnr('IsUrl', 'boolean', 'Starts with http:// or https://.', [['text', 'String']], [], regex(P('text'), '^https?://\\S+$')),
      fnr('IsStrongPassword', 'boolean', '8+ characters with upper case, lower case and a number.', [['text', 'String']], [], regex(P('text'), '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).{8,}$')),
      fnr('PasswordScore', 'int', 'From 0 (weak) to 4 (strong).', [['text', 'String']], [
        set('Score', N(0)),
        iff(cmp(b('text_length', {}, { VALUE: P('text') }), 'GTE', N(8)), [change('Score', N(1))]),
        iff(regex(P('text'), '.*[A-Z].*'), [change('Score', N(1))]),
        iff(regex(P('text'), '.*\\d.*'), [change('Score', N(1))]),
        iff(regex(P('text'), '.*[^A-Za-z0-9].*'), [change('Score', N(1))]),
      ], F('Score')),
      field('Score', 'int', N(0)),
    ],
  });

  add({
    id: 'HashAndIds', cat: 'tools', icon: 'fingerprint', pacote: 'com.fastaix.hashandids',
    desc: { en: 'SHA-256, SHA-1, SHA-512 and MD5 hashes, Base64 and unique ids (UUID).', pt: 'Hashes SHA-256, SHA-1, SHA-512 e MD5, Base64 e ids únicos (UUID).' },
    howto: { en: 'Sha256("password") gives the hexadecimal hash.', pt: 'Sha256("senha") dá o hash em hexadecimal.' },
    blocks: [
      ['Sha256', 'SHA-256'], ['Sha1', 'SHA-1'], ['Sha512', 'SHA-512'], ['Md5', 'MD5'],
    ].map(([n, a]) => fnr(n, 'String', a + ' hash in hexadecimal.', [['text', 'String']], [], b('fast_hash', { ALGO: a }, { TEXT: P('text') }))).concat([
      fnr('Base64Encode', 'String', 'Text to Base64.', [['text', 'String']], [], b('fast_text_base64', { MODE: 'encode' }, { TEXT: P('text') })),
      fnr('Base64Decode', 'String', 'Base64 to text.', [['base64', 'String']], [], b('fast_text_base64', { MODE: 'decode' }, { TEXT: P('base64') })),
      fnr('NewId', 'String', 'A new unique id.', [], [], b('fast_uuid')),
    ]),
  });

  add({
    id: 'MathTools', cat: 'tools', icon: 'calculate', pacote: 'com.fastaix.mathtools',
    desc: { en: 'Clamp, interpolation, random numbers, rounding with decimals, percentages and powers.', pt: 'Limitar, interpolar, números aleatórios, arredondar com casas, porcentagens e potências.' },
    howto: { en: 'Round(3.14159, 2) gives "3.14".', pt: 'Round(3.14159, 2) dá "3.14".' },
    blocks: [
      fnr('Clamp', 'double', 'Keeps a value between min and max.', [['value', 'double'], ['min', 'double'], ['max', 'double']], [], b('fast_math_clamp', {}, { VAL: P('value'), MIN: P('min'), MAX: P('max') })),
      fnr('Lerp', 'double', 'Value between a and b (t from 0 to 1).', [['a', 'double'], ['b', 'double'], ['t', 'double']], [], b('fast_math_lerp', {}, { A: P('a'), B: P('b'), T: P('t') })),
      fnr('RandomBetween', 'int', 'Random whole number from min to max.', [['min', 'int'], ['max', 'int']], [], b('fast_math_random', {}, { MIN: P('min'), MAX: P('max') })),
      fnr('Round', 'String', 'Number as text with some decimals.', [['value', 'double'], ['decimals', 'int']], [], b('fast_number_format', {}, { NUM: P('value'), DECIMALS: P('decimals') })),
      fnr('Percent', 'double', 'part / total * 100.', [['part', 'double'], ['total', 'double']], [], b('fast_ternary', {}, { COND: cmp(P('total'), 'EQ', N(0)), THEN: N(0), ELSE: math(math(P('part'), 'DIVIDE', P('total')), 'MULTIPLY', N(100)) })),
      fnr('Power', 'double', 'base ^ exponent.', [['base', 'double'], ['exponent', 'double']], [], b('fast_math_pow', {}, { A: P('base'), B: P('exponent') })),
      fnr('SquareRoot', 'double', 'Square root.', [['value', 'double']], [], b('fast_math_sqrt', {}, { NUM: P('value') })),
      fnr('Distance', 'double', 'Distance between two points.', [['x1', 'double'], ['y1', 'double'], ['x2', 'double'], ['y2', 'double']], [],
        b('fast_math_sqrt', {}, { NUM: math(b('fast_math_pow', {}, { A: math(P('x2'), 'MINUS', P('x1')), B: N(2) }), 'ADD', b('fast_math_pow', {}, { A: math(P('y2'), 'MINUS', P('y1')), B: N(2) })) })),
    ],
  });

  add({
    id: 'ListTools', cat: 'tools', icon: 'format_list_numbered', pacote: 'com.fastaix.listtools',
    desc: { en: 'Splits text into lists, sorts lists, joins and checks items.', pt: 'Divide texto em listas, ordena listas, junta e confere itens.' },
    howto: { en: 'Split("a,b,c", ",") gives a list with 3 items. Sort works with numbers and text.', pt: 'Split("a,b,c", ",") dá uma lista com 3 itens. Sort funciona com números e texto.' },
    blocks: [
      fnr('Split', 'YailList', 'Splits text by a separator.', [['text', 'String'], ['separator', 'String']], [], b('fast_text_split', {}, { TEXT: P('text'), DELIM: P('separator') })),
      fnr('SortAscending', 'YailList', 'Sorts from small to big / A to Z.', [['list', 'YailList']], [], b('fast_yail_list_sort', { ASC: true }, { LIST: P('list') })),
      fnr('SortDescending', 'YailList', 'Sorts from big to small / Z to A.', [['list', 'YailList']], [], b('fast_yail_list_sort', { ASC: false }, { LIST: P('list') })),
      fnr('Size', 'int', 'Number of items.', [['list', 'YailList']], [], b('fast_yail_list_size', {}, { LIST: P('list') })),
      fnr('ItemAt', 'Object', 'Item at a position (starts at 1).', [['list', 'YailList'], ['index', 'int']], [], b('fast_yail_list_get_item', {}, { LIST: P('list'), INDEX: P('index') })),
      fnr('Contains', 'boolean', 'True when the item is in the list.', [['list', 'YailList'], ['item', 'Object']], [], b('fast_yail_list_contains_item', {}, { LIST: P('list'), ITEM: P('item') })),
      fnr('Join', 'String', 'Joins all items with a separator.', [['list', 'YailList'], ['separator', 'String']], [], expr('android.text.TextUtils.join(separator, list.toArray())', 'String')),
    ],
  });

  // ===== Games & Learning =====
  add({
    id: 'Counter', cat: 'games', icon: 'exposure_plus_1', pacote: 'com.fastaix.counter',
    desc: { en: 'The simplest state example: a counter with a Designer property Step and a Changed event.', pt: 'O exemplo mais simples de estado: um contador com a propriedade Step no Designer e o evento Changed.' },
    howto: { en: 'Set Step in the Designer, call Increment from a button and show Value in a Label.', pt: 'Defina Step no Designer, chame Increment num botão e mostre Value numa Label.' },
    blocks: [
      field('Value', 'int', N(0), { prop: true, desc: 'Current value.' }),
      field('Step', 'int', N(1), { prop: true, designer: true, desc: 'How much each Increment adds.' }),
      fn('Increment', 'Adds Step.', [], [change('Value', F('Step')), fire('Changed', F('Value'))]),
      fn('Decrement', 'Subtracts Step.', [], [change('Value', math(N(0), 'MINUS', F('Step'))), fire('Changed', F('Value'))]),
      fn('Reset', 'Back to zero.', [], [set('Value', N(0)), fire('Changed', F('Value'))]),
      ev('Changed', 'The value changed.', [['value', 'int']]),
    ],
  });

  add({
    id: 'QuizGame', cat: 'games', icon: 'quiz', pacote: 'com.fastaix.quizgame',
    desc: { en: 'Keeps score, lives and streak of a quiz, with Correct, Wrong and GameOver events.', pt: 'Guarda pontos, vidas e sequência de acertos de um quiz, com os eventos Correct, Wrong e GameOver.' },
    howto: { en: 'Call Restart(3), then Answer(chosen, right) for each question. GameOver fires when Lives reaches 0.', pt: 'Chame Restart(3) e depois Answer(escolhida, certa) a cada pergunta. GameOver dispara quando Lives chega a 0.' },
    blocks: [
      field('Score', 'int', N(0), { prop: true, desc: 'Points.' }),
      field('Lives', 'int', N(3), { prop: true, desc: 'Lives left.' }),
      field('Streak', 'int', N(0), { prop: true, desc: 'Right answers in a row.' }),
      fn('Answer', 'Checks an answer (ignores case and spaces).', [['chosen', 'String'], ['right', 'String']], [
        iff(cmp(b('fast_text_case', { CASE: 'LOWER' }, { TEXT: b('fast_text_trim', {}, { TEXT: P('chosen') }) }), 'EQ', b('fast_text_case', { CASE: 'LOWER' }, { TEXT: b('fast_text_trim', {}, { TEXT: P('right') }) })), [
          change('Streak', N(1)),
          change('Score', math(N(10), 'MULTIPLY', F('Streak'))),
          fire('Correct', F('Score'), F('Streak')),
        ], [
          set('Streak', N(0)),
          change('Lives', N(-1)),
          fire('Wrong', F('Lives')),
          iff(cmp(F('Lives'), 'LTE', N(0)), [fire('GameOver', F('Score'))]),
        ]),
      ]),
      fn('Restart', 'Starts a new game with some lives.', [['lives', 'int']], [set('Score', N(0)), set('Streak', N(0)), set('Lives', P('lives'))]),
      ev('Correct', 'Right answer. Points grow with the streak.', [['score', 'int'], ['streak', 'int']]),
      ev('Wrong', 'Wrong answer.', [['livesLeft', 'int']]),
      ev('GameOver', 'No lives left.', [['finalScore', 'int']]),
    ],
  });

  add({
    id: 'DiceAndCoins', cat: 'games', icon: 'casino', pacote: 'com.fastaix.diceandcoins',
    desc: { en: 'Rolls dice, flips coins, draws a random item and shuffles numbers for board games.', pt: 'Rola dados, joga moedas, sorteia um item e embaralha números para jogos de tabuleiro.' },
    howto: { en: 'RollDice(2, 6) rolls two six-sided dice and returns the sum.', pt: 'RollDice(2, 6) rola dois dados de seis lados e devolve a soma.' },
    blocks: [
      field('Total', 'int', N(0)),
      fnr('RollDice', 'int', 'Rolls dice and returns the sum.', [['count', 'int'], ['sides', 'int']], [
        set('Total', N(0)),
        b('controls_repeat_ext', {}, { TIMES: P('count'), DO: change('Total', b('fast_math_random', {}, { MIN: N(1), MAX: P('sides') })) }),
        fire('Rolled', F('Total')),
      ], F('Total')),
      fnr('FlipCoin', 'String', 'Heads or Tails.', [], [], b('fast_ternary', {}, { COND: cmp(b('fast_math_random', {}, { MIN: N(0), MAX: N(1) }), 'EQ', N(0)), THEN: T('Heads'), ELSE: T('Tails') })),
      fnr('PickOne', 'Object', 'A random item from a list.', [['list', 'YailList']], [], b('fast_yail_list_get_item', {}, { LIST: P('list'), INDEX: b('fast_math_random', {}, { MIN: N(1), MAX: b('fast_yail_list_size', {}, { LIST: P('list') }) }) })),
      ev('Rolled', 'Dice were rolled.', [['total', 'int']]),
    ],
  });

  add({
    id: 'TipCalculator', cat: 'games', icon: 'payments', pacote: 'com.fastaix.tipcalculator',
    desc: { en: 'Tip and bill splitting with money formatting (two decimals).', pt: 'Gorjeta e divisão da conta com formato de dinheiro (duas casas).' },
    howto: { en: 'PerPerson(120, 10, 4) gives "33.00".', pt: 'PerPerson(120, 10, 4) dá "33.00".' },
    blocks: [
      fnr('Tip', 'double', 'Tip value for a percent.', [['bill', 'double'], ['percent', 'double']], [], math(P('bill'), 'MULTIPLY', math(P('percent'), 'DIVIDE', N(100)))),
      fnr('Total', 'double', 'Bill plus tip.', [['bill', 'double'], ['percent', 'double']], [], math(P('bill'), 'ADD', math(P('bill'), 'MULTIPLY', math(P('percent'), 'DIVIDE', N(100))))),
      fnr('PerPerson', 'String', 'What each person pays, as text with 2 decimals.', [['bill', 'double'], ['percent', 'double'], ['people', 'int']], [],
        fmt(math(math(P('bill'), 'ADD', math(P('bill'), 'MULTIPLY', math(P('percent'), 'DIVIDE', N(100)))), 'DIVIDE', b('fast_math_min_max', { OP: 'MAX' }, { A: P('people'), B: N(1) })), 2)),
    ],
  });

  // ---------------------------------------------------------------------------
  // Public API
  // ---------------------------------------------------------------------------
  EX.forEach((e) => {
    e.nome = e.nome || e.id;
    const ws = workspace([b('fast_create_project', { NAME: e.nome, PACKAGE: e.pacote, AUTHOR: 'FastAIX', LANGUAGE: 'java' }).block].concat(e.blocks));
    if (e.variables) ws.variables = e.variables;
    e.workspace = ws;
  });

  root.FASTAIX_EXEMPLOS_CATEGORIAS = CATS;
  root.FASTAIX_EXEMPLOS_BLOCOS = EX;

  /** Builds the project files of an example without touching the screen (used by tests and the gallery). */
  root.gerarProjetoDoExemplo = function gerarProjetoDoExemplo(id) {
    const e = EX.find((x) => x.id === id);
    if (!e) throw new Error('Unknown example ' + id);
    if (typeof registrarBlocosFastAix === 'function') registrarBlocosFastAix();
    const w = new Blockly.Workspace();
    Blockly.serialization.workspaces.load(e.workspace, w);
    const P = { nome: e.nome, pacote: e.pacote, autor: 'FastAIX', versaoCode: 1, versaoNome: '1.0', icone: 'icon.png', descricao: e.desc.en, helpers: [], componentes: [], permissoes: e.permissoes || [], deps: [], assets: [] };
    const antes = root.projetoAtivo;
    root.projetoAtivo = P;
    try {
      P.java = gerarCodigoJavaPrincipal({ workspace: w, projeto: P });
      P.fastYml = gerarFastYml(P.autor, 14);
      P.manifest = gerarAndroidManifest(P.pacote, P.permissoes);
    } finally {
      root.projetoAtivo = antes;
      w.dispose();
    }
    return P;
  };
})(typeof window !== 'undefined' ? window : globalThis);
