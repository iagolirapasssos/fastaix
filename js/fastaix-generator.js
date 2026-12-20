/*
 * FastAIX Studio - Java generator.
 *
 * Turns the Blockly workspace into one FAST-CLI component class:
 *
 *   package <package>;
 *   @Component(versionName, description, iconName)
 *   public class <Name> extends AndroidNonvisibleComponent {
 *       fields        <- "field" blocks, Blockly variables and fields that blocks need
 *       constructor   <- "when Component Initialize" and lifecycle blocks
 *       members       <- @Function, @Property, @Designer, @Event blocks
 *       helpers       <- private methods that blocks need (added once each)
 *   }
 *
 * Every block type has a generator in FASTAIX_GEN.expr (value blocks) or
 * FASTAIX_GEN.stmt (statement blocks). New block files only need to add entries
 * there (see js/fastaix-blocks-extra.js). Unknown blocks become a Java comment,
 * so the code always compiles.
 *
 * Runs in the page (global scope shared with index.html) and in tests (jsdom).
 * Author: Francisco Iago Lira Passos.
 */
(function (root) {
  'use strict';

  const GEN = root.FASTAIX_GEN = root.FASTAIX_GEN || { expr: {}, stmt: {}, top: {} };

  // ---------------------------------------------------------------------------
  // Java text helpers
  // ---------------------------------------------------------------------------
  function javaEscape(s) {
    return String(s == null ? '' : s)
      .replace(/\\/g, '\\\\')
      .replace(/"/g, '\\"')
      .replace(/\r/g, '\\r')
      .replace(/\n/g, '\\n')
      .replace(/\t/g, '\\t')
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
  }
  function javaStr(s) { return '"' + javaEscape(s) + '"'; }
  function javaIdent(s, fallback) {
    let id = String(s == null ? '' : s).trim().replace(/[^A-Za-z0-9_]/g, '_');
    if (!id) id = fallback || 'value';
    if (/^[0-9]/.test(id)) id = '_' + id;
    if (JAVA_KEYWORDS.has(id)) id = id + '_';
    return id;
  }
  const JAVA_KEYWORDS = new Set(('abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient try void volatile while true false null var record yield').split(' '));

  GEN.javaStr = javaStr;
  GEN.javaEscape = javaEscape;
  GEN.javaIdent = javaIdent;

  // Types a parameter, field or function can use.
  GEN.TYPES = ['String', 'int', 'double', 'long', 'float', 'boolean', 'YailList', 'YailDictionary', 'Object', 'AndroidViewComponent', 'Component'];
  const NUMERIC = new Set(['int', 'double', 'long', 'float', 'short', 'byte']);
  GEN.isNumeric = (t) => NUMERIC.has(t);

  // ---------------------------------------------------------------------------
  // Generation context: collects fields, helper methods, constructor code and
  // permissions while the blocks are turned into Java.
  // ---------------------------------------------------------------------------
  let CTX = null;
  function novoContexto(nomeClasse) {
    return {
      className: nomeClasse,
      uid: 0,
      fields: new Map(),     // name -> java line
      helpers: new Map(),    // key -> java code
      ctor: [],              // java lines for the constructor
      perms: new Set(),      // android permissions
      events: new Map(),     // name -> [{name, type}]
      fieldTypes: new Map(), // field block name -> java type
      functions: new Map(),  // name -> {params, ret}
      paramNames: new Set(), // every parameter name (fields with the same name need ClassName.this.)
      notes: [],
    };
  }
  GEN.ctx = () => CTX;
  // Reference to a field of the component, safe inside inner classes and when a parameter has the same name.
  GEN.refCampo = (name) => ((CTX && CTX.paramNames.has(name)) ? `${CTX.className}.this.${name}` : name);
  GEN.tmp = (base) => '_' + (base || 't') + (CTX ? ++CTX.uid : Math.floor(Math.random() * 1e6));
  GEN.field = (name, line) => { if (CTX && !CTX.fields.has(name)) CTX.fields.set(name, line); };
  GEN.helper = (key, code) => { if (CTX && !CTX.helpers.has(key)) CTX.helpers.set(key, code); };
  GEN.ctorLine = (line) => { if (CTX) CTX.ctor.push(line); };
  GEN.perm = (p) => { if (CTX && p) CTX.perms.add(p); };
  GEN.indent = (code, ind) => String(code).split('\n').map((l) => (l ? ind + l : l)).join('\n');

  // ---- shared helper methods (added to the class only when a block needs them)
  const H = GEN.H = {};
  H.ui = () => GEN.helper('ui', `    private void _ui(Runnable r) {
        if (android.os.Looper.myLooper() == android.os.Looper.getMainLooper()) r.run();
        else form.runOnUiThread(r);
    }`);
  H.fire = () => { H.ui(); GEN.helper('fire', `    private void _fire(final String eventName, final Object... args) {
        _ui(new Runnable() {
            @Override
            public void run() {
                EventDispatcher.dispatchEvent(${CTX.className}.this, eventName, args);
            }
        });
    }`); };
  H.num = () => GEN.helper('num', `    private static double _n(Object v) {
        if (v == null) return 0;
        if (v instanceof Number) return ((Number) v).doubleValue();
        if (v instanceof Boolean) return ((Boolean) v) ? 1 : 0;
        try { return Double.parseDouble(String.valueOf(v).trim()); } catch (Exception e) { return 0; }
    }`);
  H.bool = () => GEN.helper('bool', `    private static boolean _b(Object v) {
        if (v == null) return false;
        if (v instanceof Boolean) return (Boolean) v;
        if (v instanceof Number) return ((Number) v).doubleValue() != 0;
        String s = String.valueOf(v).trim();
        return s.equalsIgnoreCase("true") || s.equals("1");
    }`);
  H.str = () => GEN.helper('str', `    private static String _s(Object v) {
        if (v == null) return "";
        if (v instanceof Double && ((Double) v) == Math.rint((Double) v) && !Double.isInfinite((Double) v)) return String.valueOf(((Double) v).longValue());
        return String.valueOf(v);
    }`);
  H.dp = () => GEN.helper('dp', `    private int _dp(double v) {
        return (int) (v * form.$context().getResources().getDisplayMetrics().density + 0.5f);
    }`);
  H.color = () => { GEN.helper('color', `    private static int _color(Object c) {
        if (c instanceof Number) return (int) ((Number) c).longValue();
        String s = String.valueOf(c).trim();
        if (s.startsWith("&H")) s = "#" + s.substring(2);
        try { return android.graphics.Color.parseColor(s); } catch (Exception e) { return android.graphics.Color.BLACK; }
    }`); };
  H.view = () => {
    GEN.field('_dynViews', '    private final java.util.HashMap<String, android.view.View> _dynViews = new java.util.HashMap<String, android.view.View>();');
    GEN.helper('view', `    private android.view.View _view(Object target) {
        if (target instanceof AndroidViewComponent) return ((AndroidViewComponent) target).getView();
        if (target instanceof android.view.View) return (android.view.View) target;
        if (target != null && _dynViews.containsKey(String.valueOf(target))) return _dynViews.get(String.valueOf(target));
        return null;
    }`);
  };
  H.box = () => {
    H.view();
    GEN.helper('box', `    // The LinearLayout inside an App Inventor/Kodular arrangement (it is wrapped in a FrameLayout or ScrollView).
    private android.view.ViewGroup _box(Object target) {
        android.view.View v = _view(target);
        while (v instanceof android.view.ViewGroup && !(v instanceof android.widget.LinearLayout)) {
            android.view.ViewGroup g = (android.view.ViewGroup) v;
            android.view.View next = null;
            for (int i = 0; i < g.getChildCount(); i++) {
                if (g.getChildAt(i) instanceof android.view.ViewGroup) { next = g.getChildAt(i); break; }
            }
            if (next == null) break;
            v = next;
        }
        return (v instanceof android.view.ViewGroup) ? (android.view.ViewGroup) v : null;
    }

    private void _scrollToEnd(android.view.View v) {
        android.view.ViewParent p = v == null ? null : v.getParent();
        while (p != null) {
            if (p instanceof android.widget.ScrollView) {
                final android.widget.ScrollView sv = (android.widget.ScrollView) p;
                sv.post(new Runnable() { @Override public void run() { sv.fullScroll(android.view.View.FOCUS_DOWN); } });
                return;
            }
            if (p instanceof android.widget.HorizontalScrollView) {
                final android.widget.HorizontalScrollView hv = (android.widget.HorizontalScrollView) p;
                hv.post(new Runnable() { @Override public void run() { hv.fullScroll(android.view.View.FOCUS_RIGHT); } });
                return;
            }
            p = p.getParent();
        }
    }`);
  };
  H.handler = () => GEN.field('_handler', '    private final android.os.Handler _handler = new android.os.Handler(android.os.Looper.getMainLooper());');

  // ---------------------------------------------------------------------------
  // Type of a value block (approximate): 'int', 'double', 'String', 'boolean',
  // 'YailList', 'YailDictionary', 'Object', ... Used to convert values safely.
  // ---------------------------------------------------------------------------
  const OUTPUT_TYPE_MAP = { String: 'String', Number: 'double', Boolean: 'boolean', YailList: 'YailList', YailDictionary: 'YailDictionary', Map: 'Map' };
  const EXPR_TYPES = {
    math_number: (b) => (/^-?\d+$/.test(String(b.getFieldValue('NUM'))) ? 'int' : 'double'),
    text: () => 'String',
    logic_boolean: () => 'boolean',
    logic_compare: () => 'boolean', logic_operation: () => 'boolean', logic_negate: () => 'boolean', fast_logic_xor: () => 'boolean',
    math_arithmetic: (b) => {
      const a = tipoDe(b.getInputTargetBlock('A')), c = tipoDe(b.getInputTargetBlock('B'));
      return (a === 'int' && c === 'int' && b.getFieldValue('OP') !== 'DIVIDE' && b.getFieldValue('OP') !== 'POWER') ? 'int' : 'double';
    },
    fast_math_round_ops: (b) => (b.getFieldValue('OP') === 'round' ? 'long' : 'double'),
    fast_math_random: () => 'int', fast_math_bitwise: () => 'int', fast_math_safe_parse: () => 'int',
    fast_math_sqrt: () => 'double', fast_math_pow: () => 'double', fast_math_abs: () => 'double', fast_math_clamp: () => 'double', fast_math_lerp: () => 'double', fast_math_min_max: () => 'double',
    fast_yail_list_size: () => 'int', fast_map_size: () => 'int',
    text_length: () => 'int', text_isEmpty: () => 'boolean',
    variables_get: () => 'Object',
    fast_custom_expression_raw: (b) => b.getFieldValue('TYPE') || 'Object',
    fast_function_param_get: (b) => tipoDoParametro(b),
    fast_ternary: (b) => tipoDe(b.getInputTargetBlock('THEN')),
  };
  GEN.EXPR_TYPES = EXPR_TYPES;

  function tipoDe(b) {
    if (!b) return 'Object';
    const f = EXPR_TYPES[b.type];
    if (f) { try { return f(b) || 'Object'; } catch (e) { return 'Object'; } }
    const check = b.outputConnection && b.outputConnection.getCheck && b.outputConnection.getCheck();
    if (check && check.length === 1 && OUTPUT_TYPE_MAP[check[0]]) return OUTPUT_TYPE_MAP[check[0]];
    return 'Object';
  }
  GEN.tipoDe = tipoDe;

  function paramsDe(bloco, prefix) {
    const lista = [];
    if (!bloco || typeof bloco.getInput !== 'function') return lista;
    for (let i = 0; i < 32 && bloco.getInput(prefix + i); i++) {
      const alvo = bloco.getInputTargetBlock(prefix + i);
      let nome = prefix.toLowerCase() + (i + 1);
      let tipo = 'String';
      if (alvo) {
        if (alvo.type === 'fast_event_param_spec') {
          nome = (alvo.getFieldValue('PARAM_NAME') || '').trim() || nome;
          tipo = alvo.getFieldValue('PARAM_TYPE') || 'String';
        } else if (alvo.type === 'math_number') tipo = 'int';
        else if (alvo.type === 'logic_boolean') tipo = 'boolean';
      }
      lista.push({ name: javaIdent(nome, prefix.toLowerCase() + (i + 1)), type: tipo });
    }
    return lista;
  }
  GEN.paramsDe = paramsDe;
  // kept for compatibility with older code in index.html
  root.extrairParametrosDeBlocoMutator = paramsDe;

  function tipoDoParametro(b) {
    const nome = javaIdent(b.getFieldValue('PARAM_NAME'), 'param1');
    let p = b.getSurroundParent ? b.getSurroundParent() : null;
    while (p) {
      if (['fast_function_void', 'fast_function_return', 'fast_helper_method'].includes(p.type)) {
        const a = paramsDe(p, 'ARG').find((x) => x.name === nome);
        return a ? a.type : 'Object';
      }
      if (p.type === 'fast_event_def') {
        const a = paramsDe(p, 'PARAM').find((x) => x.name === nome);
        return a ? a.type : 'Object';
      }
      if (GEN.paramScopes && GEN.paramScopes[p.type]) {
        const t = GEN.paramScopes[p.type](p, nome);
        if (t) return t;
      }
      p = p.getSurroundParent ? p.getSurroundParent() : null;
    }
    return 'Object';
  }
  GEN.paramScopes = GEN.paramScopes || {};

  // Converts the Java expression `code` (of approximate type `from`) to type `to`.
  function converter(code, from, to) {
    if (!to || to === 'Object' || to === from) return code;
    if (to === 'String') { if (from === 'String') return code; H.str(); return `_s(${code})`; }
    if (NUMERIC.has(to)) {
      if (NUMERIC.has(from)) {
        if (to === 'double') return code;
        if (to === 'long' && (from === 'int' || from === 'long')) return code;
        if (to === 'int' && from === 'int') return code;
        if (to === 'int') return `(int) Math.round(${code})`;
        if (to === 'long') return `Math.round(${code})`;
        return `(${to}) (${code})`;
      }
      H.num();
      if (to === 'double') return `_n(${code})`;
      if (to === 'int') return `(int) Math.round(_n(${code}))`;
      if (to === 'long') return `Math.round(_n(${code}))`;
      return `(${to}) _n(${code})`;
    }
    if (to === 'boolean') { if (from === 'boolean') return code; H.bool(); return `_b(${code})`; }
    if (to === 'YailList') {
      if (from === 'YailList') return code;
      GEN.helper('asList', `    private static YailList _list(Object v) {
        if (v instanceof YailList) return (YailList) v;
        if (v instanceof java.util.Collection) return YailList.makeList((java.util.Collection) v);
        if (v instanceof Object[]) return YailList.makeList((Object[]) v);
        if (v == null || String.valueOf(v).isEmpty()) return YailList.makeEmptyList();
        return YailList.makeList(new Object[]{ v });
    }`);
      return `_list(${code})`;
    }
    if (to === 'YailDictionary') {
      if (from === 'YailDictionary') return code;
      GEN.helper('asDict', `    private static YailDictionary _dictOf(Object v) {
        if (v instanceof YailDictionary) return (YailDictionary) v;
        YailDictionary d = new YailDictionary();
        if (v instanceof java.util.Map) {
            for (Object k : ((java.util.Map) v).keySet()) d.put(k, ((java.util.Map) v).get(k));
        }
        return d;
    }`);
      return `_dictOf(${code})`;
    }
    if (to === 'AndroidViewComponent' || to === 'Component') {
      if (from === to) return code;
      return `((${to}) (${code}))`;
    }
    return code;
  }
  GEN.converter = converter;

  // Value of input `name` of block `b`, converted to `to` (or raw when `to` is empty).
  function valor(b, name, fallback, to) {
    const alvo = b && b.getInputTargetBlock ? b.getInputTargetBlock(name) : null;
    if (!alvo) return fallback == null ? 'null' : fallback;
    const code = gerarExpressaoJava(alvo);
    return to ? converter(code, tipoDe(alvo), to) : code;
  }
  GEN.valor = valor;
  GEN.texto = (b, name, fb) => valor(b, name, fb == null ? '""' : fb, 'String');
  GEN.numero = (b, name, fb) => valor(b, name, fb == null ? '0' : fb, 'double');
  GEN.inteiro = (b, name, fb) => valor(b, name, fb == null ? '0' : fb, 'int');
  GEN.logico = (b, name, fb) => valor(b, name, fb == null ? 'false' : fb, 'boolean');
  GEN.campo = (b, name, fb) => {
    const v = b && b.getFieldValue ? b.getFieldValue(name) : null;
    return (v !== null && v !== undefined && String(v).trim() !== '') ? String(v).trim() : (fb == null ? '' : fb);
  };
  GEN.corpo = (b, name, ind) => {
    const alvo = b && b.getInputTargetBlock ? b.getInputTargetBlock(name) : null;
    return alvo ? gerarStatementsJava(alvo, ind) : '';
  };

  // Calls a declared @Event (with its parameter types) on the UI thread.
  // `args` are Java expressions; returns one Java statement (with braces).
  GEN.disparar = function (nomeEvento, args, ind, argTypes) {
    const nome = javaIdent(nomeEvento, 'OnEvent');
    const params = CTX && CTX.events.get(nome);
    args = args || [];
    if (!params) {
      H.fire();
      return `${ind}_fire(${javaStr(nome)}${args.length ? ', ' + args.join(', ') : ''});\n`;
    }
    H.ui();
    const linhas = [];
    const nomes = [];
    params.forEach((p, i) => {
      const t = GEN.tmp('p');
      const raw = i < args.length ? args[i] : (p.type === 'String' ? '""' : (NUMERIC.has(p.type) ? '0' : (p.type === 'boolean' ? 'false' : 'null')));
      const fromType = (argTypes && argTypes[i]) || 'Object';
      const conv = (i < args.length) ? converter(raw, fromType, p.type) : raw;
      const jt = p.type === 'Map' ? 'java.util.Map' : p.type;
      linhas.push(`${ind}    final ${jt} ${t} = ${conv};`);
      nomes.push(t);
    });
    return `${ind}{\n${linhas.join('\n')}${linhas.length ? '\n' : ''}${ind}    _ui(new Runnable() {\n${ind}        @Override\n${ind}        public void run() {\n${ind}            ${nome}(${nomes.join(', ')});\n${ind}        }\n${ind}    });\n${ind}}\n`;
  };

  // ---------------------------------------------------------------------------
  // Expressions
  // ---------------------------------------------------------------------------
  function gerarExpressaoJava(b) {
    if (!b) return 'null';
    if (b.isEnabled && !b.isEnabled()) return 'null';
    const t = b.type;
    const custom = GEN.expr[t];
    if (custom) return custom(b, GEN);

    const val = (n, fb) => valor(b, n, fb);
    const fld = (n, fb) => GEN.campo(b, n, fb);
    const str = (n, fb) => GEN.texto(b, n, fb);
    const num = (n, fb) => GEN.numero(b, n, fb);
    const int = (n, fb) => GEN.inteiro(b, n, fb);
    const bool = (n, fb) => GEN.logico(b, n, fb);
    const varName = (f) => {
      const fieldObj = b.getField && b.getField(f || 'VAR');
      const txt = fieldObj && typeof fieldObj.getText === 'function' ? fieldObj.getText() : fld(f || 'VAR', 'var1');
      return javaIdent(txt, 'var1');
    };

    switch (t) {
      case 'math_number': {
        const n = fld('NUM', '0');
        return /^-?\d+$/.test(n) && Math.abs(Number(n)) > 2147483647 ? n + 'L' : n;
      }
      case 'text': return javaStr(b.getFieldValue('TEXT') == null ? '' : b.getFieldValue('TEXT'));
      case 'logic_boolean': return fld('BOOL', 'TRUE') === 'TRUE' ? 'true' : 'false';
      case 'logic_null': return 'null';
      case 'variables_get': return GEN.refCampo(varName('VAR'));
      case 'fast_custom_expression_raw': {
        const alvo = b.getInputTargetBlock('EXPR');
        if (alvo && alvo.type === 'text') return '(' + (alvo.getFieldValue('TEXT') || 'null') + ')';
        return alvo ? gerarExpressaoJava(alvo) : 'null';
      }
      case 'fast_function_param_get': return javaIdent(fld('PARAM_NAME', 'param1'), 'param1');
      case 'fast_event_param_spec': {
        const alvo = b.getInputTargetBlock('DEFAULT_VAL');
        return alvo ? gerarExpressaoJava(alvo) : 'null';
      }
      case 'fast_function_call': {
        const fn = javaIdent(fld('NAME', 'SumNumber'), 'SumNumber');
        const sig = CTX && CTX.functions.get(fn);
        const args = [];
        for (let i = 0; b.getInput('ARG' + i); i++) {
          const want = sig && sig.params[i] ? sig.params[i].type : '';
          args.push(valor(b, 'ARG' + i, want === 'String' ? '""' : '0', want));
        }
        return `${fn}(${args.join(', ')})`;
      }
      case 'fast_helper_call': {
        const cls = javaIdent(fld('CLASS_NAME', 'FormatHelper'), 'FormatHelper');
        const mth = javaIdent(fld('METHOD_NAME', 'formatData'), 'formatData');
        const args = [];
        for (let i = 0; b.getInput('ARG' + i); i++) args.push(val('ARG' + i, '""'));
        return `${cls}.${mth}(${args.join(', ')})`;
      }
      case 'fast_generic_custom_block': {
        let code = fld('TEMPLATE', 'null');
        for (let i = 0; b.getInput('INPUT' + i); i++) code = code.split('%' + (i + 1)).join(val('INPUT' + i, 'null'));
        return '(' + code + ')';
      }

      // --- lists
      case 'yail_list_create_with': {
        const items = [];
        for (let i = 0; b.getInput('ADD' + i); i++) items.push(val('ADD' + i, '""'));
        return `YailList.makeList(new Object[]{${items.join(', ')}})`;
      }
      case 'fast_yail_list_empty': return 'YailList.makeEmptyList()';
      case 'fast_yail_list_create': return `YailList.makeList(java.util.Arrays.asList((Object[]) ${str('ITEMS', '"A,B,C"')}.split("\\\\s*,\\\\s*")))`;
      case 'fast_yail_list_size': return `${valor(b, 'LIST', 'YailList.makeEmptyList()', 'YailList')}.size()`;
      case 'fast_yail_list_get_item': {
        GEN.helper('listGet', `    private static Object _listGet(YailList list, int index) {
        if (list == null || index < 1 || index > list.size()) return "";
        return list.getObject(index - 1);
    }`);
        return `_listGet(${valor(b, 'LIST', 'YailList.makeEmptyList()', 'YailList')}, ${int('INDEX', '1')})`;
      }
      case 'fast_yail_list_contains_item': return `${valor(b, 'LIST', 'YailList.makeEmptyList()', 'YailList')}.contains(${val('ITEM', '""')})`;
      case 'fast_yail_list_sort': {
        GEN.helper('listSort', `    private static YailList _listSort(YailList list, final boolean asc) {
        java.util.ArrayList<Object> items = new java.util.ArrayList<Object>();
        for (int i = 0; i < list.size(); i++) items.add(list.getObject(i));
        java.util.Collections.sort(items, new java.util.Comparator<Object>() {
            @Override
            public int compare(Object a, Object b) {
                int r;
                if (a instanceof Number && b instanceof Number) r = Double.compare(((Number) a).doubleValue(), ((Number) b).doubleValue());
                else r = String.valueOf(a).compareToIgnoreCase(String.valueOf(b));
                return asc ? r : -r;
            }
        });
        return YailList.makeList(items);
    }`);
        return `_listSort(${valor(b, 'LIST', 'YailList.makeEmptyList()', 'YailList')}, ${b.getFieldValue('ASC') === 'FALSE' ? 'false' : 'true'})`;
      }
      case 'fast_yail_json_to_list': {
        GEN.helper('jsonToList', `    private static YailList _jsonList(String json) {
        try {
            Object o = com.google.appinventor.components.runtime.util.JsonUtil.getObjectFromJson(json, false);
            if (o instanceof YailList) return (YailList) o;
            if (o instanceof java.util.List) return YailList.makeList((java.util.List) o);
        } catch (Exception e) {}
        return YailList.makeEmptyList();
    }`);
        return `_jsonList(${str('JSON', '"[]"')})`;
      }
      case 'fast_yail_list_to_json':
      case 'fast_yail_dict_to_json':
      case 'fast_map_to_json': {
        GEN.helper('toJson', `    private static String _toJson(Object v) {
        try {
            if (v instanceof java.util.Map && !(v instanceof YailDictionary)) return new org.json.JSONObject((java.util.Map) v).toString();
            return com.google.appinventor.components.runtime.util.JsonUtil.getJsonRepresentation(v);
        } catch (Exception e) {
            return String.valueOf(v);
        }
    }`);
        return `_toJson(${val(t === 'fast_yail_list_to_json' ? 'LIST' : (t === 'fast_map_to_json' ? 'MAP' : 'DICT'), 'null')})`;
      }

      // --- dictionaries & maps
      case 'fast_yail_dict_create': return 'new YailDictionary()';
      case 'yail_dict_create_with': {
        const kv = [];
        for (let i = 0; b.getInput('KEY' + i); i++) kv.push(val('KEY' + i, '""'), val('VAL' + i, '""'));
        if (!kv.length) return 'new YailDictionary()';
        GEN.helper('dictKv', `    private static YailDictionary _dict(Object... kv) {
        YailDictionary d = new YailDictionary();
        for (int i = 0; i + 1 < kv.length; i += 2) d.put(kv[i], kv[i + 1]);
        return d;
    }`);
        return `_dict(${kv.join(', ')})`;
      }
      case 'fast_yail_dict_get_val': return `${valor(b, 'DICT', 'new YailDictionary()', 'YailDictionary')}.getOrDefault(${val('KEY', '"key"')}, ${b.getInput('DEFAULT') ? val('DEFAULT', '""') : val('DEF', '""')})`;
      case 'fast_yail_dict_has_key': return `${valor(b, 'DICT', 'new YailDictionary()', 'YailDictionary')}.containsKey(${val('KEY', '"key"')})`;
      case 'fast_yail_dict_get_path': return `${valor(b, 'DICT', 'new YailDictionary()', 'YailDictionary')}.get(${val('PATH', '"path"')})`;
      case 'fast_yail_dict_all_keys': return `YailList.makeList(${valor(b, 'DICT', 'new YailDictionary()', 'YailDictionary')}.keySet())`;
      case 'fast_yail_json_to_dict': {
        GEN.helper('jsonToDict', `    private static YailDictionary _jsonDict(String json) {
        try {
            Object o = com.google.appinventor.components.runtime.util.JsonUtil.getObjectFromJson(json, true);
            if (o instanceof YailDictionary) return (YailDictionary) o;
        } catch (Exception e) {}
        return new YailDictionary();
    }`);
        return `_jsonDict(${str('JSON', '"{}"')})`;
      }
      case 'fast_map_empty': return 'new java.util.HashMap<String, Object>()';
      case 'fast_map_create_with': {
        const kv = [];
        for (let i = 0; b.getInput('KEY' + i); i++) kv.push(str('KEY' + i, '""'), val('VAL' + i, '""'));
        GEN.helper('mapKv', `    private static java.util.HashMap<String, Object> _map(Object... kv) {
        java.util.HashMap<String, Object> m = new java.util.HashMap<String, Object>();
        for (int i = 0; i + 1 < kv.length; i += 2) m.put(String.valueOf(kv[i]), kv[i + 1]);
        return m;
    }`);
        return `_map(${kv.join(', ')})`;
      }
      case 'fast_map_get': return `((java.util.Map) ${val('MAP', 'new java.util.HashMap<String, Object>()')}).get(${str('KEY', '"key"')})`;
      case 'fast_map_contains_key': return `((java.util.Map) ${val('MAP', 'new java.util.HashMap<String, Object>()')}).containsKey(${str('KEY', '"key"')})`;
      case 'fast_map_keys': return `YailList.makeList(((java.util.Map) ${val('MAP', 'new java.util.HashMap<String, Object>()')}).keySet())`;
      case 'fast_map_size': return `((java.util.Map) ${val('MAP', 'new java.util.HashMap<String, Object>()')}).size()`;
      case 'fast_map_from_json': {
        GEN.helper('jsonToMap', `    private static java.util.HashMap<String, Object> _jsonMap(String json) {
        java.util.HashMap<String, Object> m = new java.util.HashMap<String, Object>();
        try {
            org.json.JSONObject o = new org.json.JSONObject(json);
            java.util.Iterator<String> it = o.keys();
            while (it.hasNext()) { String k = it.next(); m.put(k, o.get(k)); }
        } catch (Exception e) {}
        return m;
    }`);
        return `_jsonMap(${str('JSON', '"{}"')})`;
      }

      // --- logic & math
      case 'fast_ternary': {
        const tt = tipoDe(b.getInputTargetBlock('THEN'));
        return `(${bool('COND', 'true')} ? ${val('THEN', '1')} : ${valor(b, 'ELSE', '0', tt === 'Object' ? '' : tt)})`;
      }
      case 'fast_null_check': {
        const tmp = val('VAL', 'null');
        return `(${tmp} != null ? ${tmp} : ${val('FALLBACK', '""')})`;
      }
      case 'logic_compare': {
        const ops = { EQ: '==', NEQ: '!=', LT: '<', LTE: '<=', GT: '>', GTE: '>=' };
        const op = ops[fld('OP', 'EQ')] || '==';
        const ta = tipoDe(b.getInputTargetBlock('A')), tb = tipoDe(b.getInputTargetBlock('B'));
        if (NUMERIC.has(ta) && NUMERIC.has(tb)) return `(${val('A', '0')} ${op} ${val('B', '0')})`;
        if (ta === 'boolean' && tb === 'boolean' && (op === '==' || op === '!=')) return `(${val('A', 'false')} ${op} ${val('B', 'false')})`;
        if (op === '==' || op === '!=') {
          H.str();
          const a = valor(b, 'A', '""'), c = valor(b, 'B', '""');
          const eq = (NUMERIC.has(ta) || NUMERIC.has(tb)) ? (H.num(), `(_n(${a}) == _n(${c}))`) : `_s(${a}).equals(_s(${c}))`;
          return op === '==' ? `(${eq})` : `(!${eq})`;
        }
        return `(${num('A', '0')} ${op} ${num('B', '0')})`;
      }
      case 'logic_operation': return `(${bool('A', 'true')} ${fld('OP', 'AND') === 'OR' ? '||' : '&&'} ${bool('B', 'true')})`;
      case 'logic_negate': return `(!${bool('BOOL', 'false')})`;
      case 'fast_logic_xor': return `(${bool('A', 'true')} ^ ${bool('B', 'false')})`;
      case 'math_arithmetic': {
        const op = fld('OP', 'ADD');
        if (op === 'POWER') return `Math.pow(${num('A', '0')}, ${num('B', '0')})`;
        const ops = { ADD: '+', MINUS: '-', MULTIPLY: '*', DIVIDE: '/' };
        const ta = tipoDe(b.getInputTargetBlock('A')), tb = tipoDe(b.getInputTargetBlock('B'));
        if (op !== 'DIVIDE' && ta === 'int' && tb === 'int') return `(${val('A', '0')} ${ops[op]} ${val('B', '0')})`;
        return `(${num('A', '0')} ${ops[op] || '+'} ${num('B', '0')})`;
      }
      case 'fast_math_clamp': return `Math.max(${num('MIN', '0')}, Math.min(${num('MAX', '100')}, ${num('VAL', '50')}))`;
      case 'fast_math_lerp': {
        const a = b.getInput('A') ? num('A', '0') : num('START', '0');
        const e = b.getInput('B') ? num('B', '100') : num('END', '100');
        const tt = b.getInput('T') ? num('T', '0.5') : num('AMT', '0.5');
        return `(${a} + (${e} - ${a}) * ${tt})`;
      }
      case 'fast_math_pow': return `Math.pow(${b.getInput('A') ? num('A', '2') : num('BASE', '2')}, ${b.getInput('B') ? num('B', '3') : num('EXP', '3')})`;
      case 'fast_math_sqrt': return `Math.sqrt(${num('NUM', '16')})`;
      case 'fast_math_abs': return `Math.abs(${num('NUM', '0')})`;
      case 'fast_math_round_ops': {
        const op = fld('OP', 'round').toLowerCase();
        return `Math.${['round', 'floor', 'ceil'].includes(op) ? op : 'round'}(${num('NUM', '0')})`;
      }
      case 'fast_math_min_max': return `Math.${fld('OP', 'min').toLowerCase() === 'max' ? 'max' : 'min'}(${num('A', '1')}, ${num('B', '2')})`;
      case 'fast_math_random': {
        const mn = int('MIN', '1'), mx = int('MAX', '100');
        return `(${mn} + new java.util.Random().nextInt(Math.max(1, (${mx}) - (${mn}) + 1)))`;
      }
      case 'fast_math_bitwise': {
        const op = ['&', '|', '^', '<<', '>>', '>>>'].includes(fld('OP', '&')) ? fld('OP', '&') : '&';
        return `(${int('A', '0')} ${op} ${int('B', '0')})`;
      }
      case 'fast_math_safe_parse': {
        H.num();
        return `(int) _n(${b.getInput('TEXT') ? val('TEXT', '"0"') : val('STR', '"0"')})`;
      }

      // --- text
      case 'fast_text_join_mutator_block': {
        H.str();
        const parts = [];
        for (let i = 0; b.getInput('ADD' + i); i++) parts.push(`_s(${val('ADD' + i, '""')})`);
        return parts.length ? `(${parts.join(' + ')})` : '""';
      }
      case 'text_join': {
        H.str();
        const parts = [];
        for (let i = 0; b.getInput('ADD' + i); i++) parts.push(`_s(${val('ADD' + i, '""')})`);
        return parts.length ? `(${parts.join(' + ')})` : '""';
      }
      case 'text_length': return `${str('VALUE', '""')}.length()`;
      case 'text_isEmpty': return `${str('VALUE', '""')}.isEmpty()`;
      case 'fast_text_substring': {
        GEN.helper('substr', `    private static String _sub(String s, int from, int to) {
        if (s == null) return "";
        from = Math.max(0, Math.min(from, s.length()));
        to = Math.max(from, Math.min(to, s.length()));
        return s.substring(from, to);
    }`);
        return `_sub(${str('TEXT', '""')}, ${b.getInput('FROM') ? int('FROM', '0') : int('START', '0')}, ${b.getInput('TO') ? int('TO', '1') : int('END', '1')})`;
      }
      case 'fast_text_case': return (fld('CASE', fld('MODE', 'UPPER')) === 'LOWER') ? `${str('TEXT', '""')}.toLowerCase()` : `${str('TEXT', '""')}.toUpperCase()`;
      case 'fast_text_trim': return `${str('TEXT', '""')}.trim()`;
      case 'fast_text_contains': return `${str('TEXT', '""')}.contains(${b.getInput('SEARCH') ? str('SEARCH', '""') : str('SUB', '""')})`;
      case 'fast_text_split': return `YailList.makeList((Object[]) ${str('TEXT', '""')}.split(java.util.regex.Pattern.quote(${str('DELIM', '","')})))`;
      case 'fast_text_replace': return `${str('TEXT', '""')}.replace(${str('TARGET', '""')}, ${b.getInput('REPL') ? str('REPL', '""') : str('REPLACEMENT', '""')})`;
      case 'fast_text_regex_match': return `${str('TEXT', '""')}.matches(${b.getInput('PATTERN') ? str('PATTERN', '".*"') : str('REGEX', '".*"')})`;
      case 'fast_text_regex_replace': return `${str('TEXT', '""')}.replaceAll(${b.getInput('PATTERN') ? str('PATTERN', '".*"') : str('REGEX', '".*"')}, ${b.getInput('REPL') ? str('REPL', '""') : str('REPLACEMENT', '""')})`;
      case 'fast_text_base64':
        return fld('MODE', 'encode').toLowerCase() === 'decode'
          ? `new String(android.util.Base64.decode(${str('TEXT', '""')}, android.util.Base64.DEFAULT), java.nio.charset.Charset.forName("UTF-8"))`
          : `android.util.Base64.encodeToString(${str('TEXT', '""')}.getBytes(java.nio.charset.Charset.forName("UTF-8")), android.util.Base64.NO_WRAP)`;

      // --- Android
      case 'fast_device_info': {
        const info = fld('INFO', fld('PROP', 'Build.MODEL'));
        if (/SDK_INT/.test(info)) return 'android.os.Build.VERSION.SDK_INT';
        return info.startsWith('Build.') ? `android.os.${info}` : `android.os.Build.${info}`;
      }
      case 'fast_clipboard_get':
        GEN.helper('clipGet', `    private String _clipboardText() {
        android.content.ClipboardManager cm = (android.content.ClipboardManager) form.$context().getSystemService(android.content.Context.CLIPBOARD_SERVICE);
        if (cm == null || !cm.hasPrimaryClip() || cm.getPrimaryClip().getItemCount() == 0) return "";
        CharSequence t = cm.getPrimaryClip().getItemAt(0).coerceToText(form.$context());
        return t == null ? "" : t.toString();
    }`);
        return '_clipboardText()';
      case 'fast_android_power_is_charging':
        GEN.helper('battery', BATTERY_HELPER);
        return '_batteryCharging()';
      case 'fast_android_battery_temp':
        GEN.helper('battery', BATTERY_HELPER);
        return '_batteryTemperature()';
      case 'fast_android_screen_dimen': {
        const map = { WIDTH: 'widthPixels', HEIGHT: 'heightPixels', DPI: 'densityDpi' };
        return `form.$context().getResources().getDisplayMetrics().${map[fld('DIMEN', fld('DIM', 'WIDTH'))] || 'widthPixels'}`;
      }
      case 'fast_shared_prefs_get': return `form.$context().getSharedPreferences("FastAIXPrefs", 0).getString(${str('KEY', '"key"')}, ${str('DEF', '""')})`;
      case 'fast_http_get':
      case 'fast_http_post':
        GEN.perm('android.permission.INTERNET');
        GEN.helper('http', HTTP_HELPER);
        if (t === 'fast_http_get') return `_httpText("GET", ${str('URL', '""')}, null, "application/json", ${b.getInput('TIMEOUT') ? int('TIMEOUT', '15000') : '15000'})`;
        return `_httpText("POST", ${str('URL', '""')}, ${str('BODY', '""')}, "application/json", 15000)`;
      case 'fast_is_network_available':
        GEN.perm('android.permission.ACCESS_NETWORK_STATE');
        GEN.helper('online', `    private boolean _online() {
        android.net.ConnectivityManager cm = (android.net.ConnectivityManager) form.$context().getSystemService(android.content.Context.CONNECTIVITY_SERVICE);
        if (cm == null) return false;
        android.net.NetworkInfo ni = cm.getActiveNetworkInfo();
        return ni != null && ni.isConnected();
    }`);
        return '_online()';
      case 'fast_android_permission_check':
        return `(android.os.Build.VERSION.SDK_INT < 23 || form.$context().checkSelfPermission(${javaStr(fld('PERM', 'android.permission.CAMERA'))}) == android.content.pm.PackageManager.PERMISSION_GRANTED)`;
      case 'fast_android_file_read_private':
        GEN.helper('readStream', READ_STREAM_HELPER);
        GEN.helper('readPrivate', `    private String _readPrivate(String name) {
        try { return _readAll(form.$context().openFileInput(name)); } catch (Exception e) { return ""; }
    }`);
        return `_readPrivate(${str('FILENAME', '"data.txt"')})`;
      case 'fast_android_file_read_asset':
        GEN.helper('readStream', READ_STREAM_HELPER);
        GEN.helper('readAsset', `    private String _readAsset(String name) {
        try { return _readAll(form.openAssetForExtension(this, name)); } catch (Exception e) {
            try { return _readAll(form.$context().getAssets().open(name)); } catch (Exception e2) { return ""; }
        }
    }`);
        return `_readAsset(${b.getInput('ASSET_NAME') ? str('ASSET_NAME', '"data.txt"') : str('FILENAME', '"data.txt"')})`;
      case 'fast_android_file_delete': return `new java.io.File(form.$context().getFilesDir(), ${str('FILENAME', '"data.txt"')}).delete()`;
      default:
        return 'null';
    }
  }

  const BATTERY_HELPER = `    private android.content.Intent _batteryIntent() {
        return form.$context().registerReceiver(null, new android.content.IntentFilter(android.content.Intent.ACTION_BATTERY_CHANGED));
    }

    private boolean _batteryCharging() {
        android.content.Intent i = _batteryIntent();
        if (i == null) return false;
        int st = i.getIntExtra(android.os.BatteryManager.EXTRA_STATUS, -1);
        return st == android.os.BatteryManager.BATTERY_STATUS_CHARGING || st == android.os.BatteryManager.BATTERY_STATUS_FULL;
    }

    private double _batteryTemperature() {
        android.content.Intent i = _batteryIntent();
        return i == null ? 0 : i.getIntExtra(android.os.BatteryManager.EXTRA_TEMPERATURE, 0) / 10.0;
    }

    private int _batteryLevel() {
        android.content.Intent i = _batteryIntent();
        if (i == null) return -1;
        int level = i.getIntExtra(android.os.BatteryManager.EXTRA_LEVEL, -1);
        int scale = i.getIntExtra(android.os.BatteryManager.EXTRA_SCALE, 100);
        return scale > 0 ? Math.round(level * 100f / scale) : level;
    }`;
  GEN.BATTERY_HELPER = BATTERY_HELPER;

  const READ_STREAM_HELPER = `    private static String _readAll(java.io.InputStream in) throws java.io.IOException {
        java.io.ByteArrayOutputStream out = new java.io.ByteArrayOutputStream();
        byte[] buf = new byte[8192];
        int n;
        try {
            while ((n = in.read(buf)) != -1) out.write(buf, 0, n);
        } finally {
            in.close();
        }
        return new String(out.toByteArray(), "UTF-8");
    }`;
  GEN.READ_STREAM_HELPER = READ_STREAM_HELPER;

  const HTTP_HELPER = READ_STREAM_HELPER + `

    // Runs an HTTP request (call it from a background thread). Returns {status code, body}.
    private static String[] _http(String method, String url, String body, String contentType, int timeoutMs) throws Exception {
        java.net.HttpURLConnection c = (java.net.HttpURLConnection) new java.net.URL(url).openConnection();
        c.setRequestMethod(method);
        c.setConnectTimeout(timeoutMs);
        c.setReadTimeout(timeoutMs);
        c.setRequestProperty("Accept", "application/json, text/plain, */*");
        if (body != null && !method.equals("GET")) {
            c.setDoOutput(true);
            c.setRequestProperty("Content-Type", contentType == null ? "application/json" : contentType);
            java.io.OutputStream os = c.getOutputStream();
            os.write(body.getBytes("UTF-8"));
            os.close();
        }
        int code = c.getResponseCode();
        java.io.InputStream in = code >= 400 ? c.getErrorStream() : c.getInputStream();
        String text = in == null ? "" : _readAll(in);
        c.disconnect();
        return new String[]{ String.valueOf(code), text };
    }

    private static String _httpText(String method, String url, String body, String contentType, int timeoutMs) {
        try { return _http(method, url, body, contentType, timeoutMs)[1]; } catch (Exception e) { return ""; }
    }`;
  GEN.HTTP_HELPER = HTTP_HELPER;

  // ---------------------------------------------------------------------------
  // Statements
  // ---------------------------------------------------------------------------
  function gerarStatementsJava(primeiro, ind) {
    ind = ind || '        ';
    let code = '';
    let b = primeiro;
    while (b) {
      if (!(b.isEnabled && !b.isEnabled())) code += gerarStatement(b, ind);
      b = b.getNextBlock ? b.getNextBlock() : (b.nextConnection && b.nextConnection.targetBlock());
    }
    return code;
  }

  function gerarStatement(b, ind) {
    const t = b.type;
    const custom = GEN.stmt[t];
    if (custom) return custom(b, ind, GEN);
    const val = (n, fb) => valor(b, n, fb);
    const fld = (n, fb) => GEN.campo(b, n, fb);
    const str = (n, fb) => GEN.texto(b, n, fb);
    const int = (n, fb) => GEN.inteiro(b, n, fb);
    const bool = (n, fb) => GEN.logico(b, n, fb);
    const stmt = (n) => GEN.corpo(b, n, ind + '    ');
    const bloco = (linhas) => `${ind}{\n${linhas.map((l) => ind + '    ' + l).join('\n')}\n${ind}}\n`;
    const varName = (f) => {
      const fieldObj = b.getField && b.getField(f || 'VAR');
      const txt = fieldObj && typeof fieldObj.getText === 'function' ? fieldObj.getText() : fld(f || 'VAR', 'var1');
      return javaIdent(txt, 'var1');
    };

    switch (t) {
      case 'variables_set': return `${ind}${GEN.refCampo(varName('VAR'))} = ${val('VALUE', 'null')};\n`;
      case 'math_change': H.num(); return `${ind}${GEN.refCampo(varName('VAR'))} = _n(${GEN.refCampo(varName('VAR'))}) + ${GEN.numero(b, 'DELTA', '1')};\n`;
      case 'fast_custom_java_raw': return `${ind}${fld('CODE', '// custom statement')}\n`;
      case 'fast_generic_custom_block': {
        let tmpl = fld('TEMPLATE', '// custom statement');
        for (let i = 0; b.getInput('INPUT' + i); i++) tmpl = tmpl.split('%' + (i + 1)).join(val('INPUT' + i, 'null'));
        return `${ind}${tmpl}${/[;}]\s*$/.test(tmpl) || /^\s*\/\//.test(tmpl) ? '' : ';'}\n`;
      }
      case 'fast_dispatch_event': return GEN.disparar(fld('NAME', 'OnEvent'), [], ind);
      case 'fast_dispatch_event_1':
        return GEN.disparar(fld('NAME', 'OnEvent'), [val('ARG1', '""')], ind, [tipoDe(b.getInputTargetBlock('ARG1'))]);
      case 'fast_dispatch_event_2':
        return GEN.disparar(fld('NAME', 'OnEvent'), [val('ARG1', '0'), val('ARG2', '""')], ind, [tipoDe(b.getInputTargetBlock('ARG1')), tipoDe(b.getInputTargetBlock('ARG2'))]);
      case 'fast_dispatch_event_varargs': {
        const args = [], tipos = [];
        for (let i = 0; b.getInput('PARAM' + i); i++) { args.push(val('PARAM' + i, '""')); tipos.push(tipoDe(b.getInputTargetBlock('PARAM' + i))); }
        return GEN.disparar(fld('NAME', 'OnEvent'), args, ind, tipos);
      }
      case 'controls_if':
      case 'fast_if_mutator_block': {
        let s = `${ind}if (${bool('IF0', 'false')}) {\n${stmt('DO0')}${ind}}`;
        for (let i = 1; b.getInput('IF' + i); i++) s += ` else if (${bool('IF' + i, 'false')}) {\n${stmt('DO' + i)}${ind}}`;
        if (b.getInput('ELSE')) s += ` else {\n${stmt('ELSE')}${ind}}`;
        return s + '\n';
      }
      case 'controls_repeat_ext': {
        const i = GEN.tmp('i');
        return `${ind}for (int ${i} = 0; ${i} < ${int('TIMES', '10')}; ${i}++) {\n${stmt('DO')}${ind}}\n`;
      }
      case 'controls_whileUntil': {
        const until = fld('MODE', 'WHILE') === 'UNTIL';
        return `${ind}while (${until ? '!' : ''}${bool('BOOL', 'false')}) {\n${stmt('DO')}${ind}}\n`;
      }
      case 'controls_flow_statements':
        return `${ind}${fld('FLOW', 'BREAK') === 'CONTINUE' ? 'continue' : 'break'};\n`;
      case 'fast_while_safe': {
        const max = parseInt(fld('MAX', '1000'), 10) || 1000;
        const i = GEN.tmp('w');
        return `${ind}for (int ${i} = 0; ${bool('COND', 'false')} && ${i} < ${max}; ${i}++) {\n${stmt('STACK') || stmt('DO')}${ind}}\n`;
      }
      case 'fast_switch_case': {
        H.str();
        let s = `${ind}switch (_s(${b.getInput('VAR') ? val('VAR', '""') : val('SWITCH_VAL', '""')})) {\n`;
        for (let i = 1; b.getInput('VAL' + i); i++) {
          const alvo = b.getInputTargetBlock('VAL' + i);
          const lit = alvo && alvo.type === 'text' ? javaStr(alvo.getFieldValue('TEXT')) : (alvo && alvo.type === 'math_number' ? javaStr(alvo.getFieldValue('NUM')) : javaStr('case' + i));
          s += `${ind}    case ${lit}: {\n${GEN.corpo(b, 'DO' + i, ind + '        ')}${ind}        break;\n${ind}    }\n`;
        }
        if (b.getInput('DEFAULT')) s += `${ind}    default: {\n${GEN.corpo(b, 'DEFAULT', ind + '        ')}${ind}        break;\n${ind}    }\n`;
        return s + `${ind}}\n`;
      }
      case 'fast_try_catch': {
        const e = javaIdent(fld('ERR_VAR', 'e'), 'e');
        return `${ind}try {\n${stmt('TRY')}${ind}} catch (Exception ${e}) {\n${stmt('CATCH')}${ind}}\n`;
      }
      case 'fast_try_catch_finally': {
        const e = javaIdent(fld('ERR_VAR', 'e'), 'e');
        return `${ind}try {\n${stmt('TRY')}${ind}} catch (Exception ${e}) {\n${stmt('CATCH')}${ind}} finally {\n${stmt('FINALLY')}${ind}}\n`;
      }
      case 'fast_async_run':
      case 'fast_function_async':
        return `${ind}com.google.appinventor.components.runtime.util.AsynchUtil.runAsynchronously(new Runnable() {\n${ind}    @Override\n${ind}    public void run() {\n${GEN.corpo(b, 'STACK', ind + '        ')}${ind}    }\n${ind}});\n`;
      case 'fast_completable_future': {
        H.ui();
        const r = GEN.tmp('r');
        return `${ind}com.google.appinventor.components.runtime.util.AsynchUtil.runAsynchronously(new Runnable() {\n${ind}    @Override\n${ind}    public void run() {\n${ind}        final Object ${r} = ${val('SUPPLIER', 'null')};\n${ind}        _ui(new Runnable() {\n${ind}            @Override\n${ind}            public void run() {\n${GEN.corpo(b, 'THEN_UI', ind + '                ') || GEN.corpo(b, 'STACK', ind + '                ')}${ind}            }\n${ind}        });\n${ind}    }\n${ind}});\n`;
      }
      case 'fast_ui_thread_run':
      case 'fast_function_ui_thread':
        H.ui();
        return `${ind}_ui(new Runnable() {\n${ind}    @Override\n${ind}    public void run() {\n${GEN.corpo(b, 'STACK', ind + '        ')}${ind}    }\n${ind}});\n`;
      case 'fast_thread_delay':
        return `${ind}try { Thread.sleep((long) ${b.getInput('DELAY') ? GEN.numero(b, 'DELAY', '500') : GEN.numero(b, 'MS', '500')}); } catch (InterruptedException ignored) {}\n${stmt('STACK')}`;
      case 'fast_synchronized': return `${ind}synchronized (this) {\n${stmt('STACK')}${ind}}\n`;
      case 'fast_toast':
        return `${ind}android.widget.Toast.makeText(form.$context(), ${str('MESSAGE', '"Hello"')}, ${fld('IS_LONG', 'FALSE') === 'TRUE' ? 'android.widget.Toast.LENGTH_LONG' : 'android.widget.Toast.LENGTH_SHORT'}).show();\n`;
      case 'fast_vibrate':
        GEN.perm('android.permission.VIBRATE');
        GEN.helper('vibrate', `    private void _vibrate(long ms) {
        try {
            android.os.Vibrator v = (android.os.Vibrator) form.$context().getSystemService(android.content.Context.VIBRATOR_SERVICE);
            if (v != null && v.hasVibrator()) v.vibrate(ms);
        } catch (Exception e) {}
    }`);
        return `${ind}_vibrate((long) ${GEN.numero(b, 'MS', '500')});\n`;
      case 'fast_clipboard_set':
        return bloco([
          'android.content.ClipboardManager cm = (android.content.ClipboardManager) form.$context().getSystemService(android.content.Context.CLIPBOARD_SERVICE);',
          `if (cm != null) cm.setPrimaryClip(android.content.ClipData.newPlainText("text", ${str('TEXT', '""')}));`,
        ]);
      case 'fast_log': {
        const lvl = ['d', 'i', 'w', 'e', 'v'].includes(fld('LEVEL', 'd').toLowerCase()) ? fld('LEVEL', 'd').toLowerCase() : 'd';
        return `${ind}android.util.Log.${lvl}(${str('TAG', '"FastAIX"')}, ${b.getInput('MESSAGE') ? str('MESSAGE', '""') : str('MSG', '""')});\n`;
      }
      case 'fast_shared_prefs_set':
        return `${ind}form.$context().getSharedPreferences("FastAIXPrefs", 0).edit().putString(${str('KEY', '"key"')}, ${str('VAL', '""')}).apply();\n`;
      case 'fast_android_notif_channel': {
        const imp = /IMPORTANCE_(DEFAULT|HIGH|LOW|MIN|MAX)/.exec(fld('IMPORTANCE', 'IMPORTANCE_DEFAULT'));
        return bloco([
          'if (android.os.Build.VERSION.SDK_INT >= 26) {',
          '    android.app.NotificationManager nm = (android.app.NotificationManager) form.$context().getSystemService(android.content.Context.NOTIFICATION_SERVICE);',
          `    if (nm != null) nm.createNotificationChannel(new android.app.NotificationChannel(${javaStr(fld('CHANNEL_ID', 'my_channel'))}, ${javaStr(fld('NAME', 'Updates'))}, android.app.NotificationManager.IMPORTANCE_${imp ? imp[1] : 'DEFAULT'}));`,
          '}',
        ]);
      }
      case 'fast_android_notif_send': {
        GEN.perm('android.permission.POST_NOTIFICATIONS');
        GEN.helper('notify', `    private void _notify(int id, String channel, String title, String text) {
        android.app.NotificationManager nm = (android.app.NotificationManager) form.$context().getSystemService(android.content.Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        android.app.Notification.Builder nb;
        if (android.os.Build.VERSION.SDK_INT >= 26) {
            if (nm.getNotificationChannel(channel) == null) {
                nm.createNotificationChannel(new android.app.NotificationChannel(channel, channel, android.app.NotificationManager.IMPORTANCE_DEFAULT));
            }
            nb = new android.app.Notification.Builder(form.$context(), channel);
        } else {
            nb = new android.app.Notification.Builder(form.$context());
        }
        android.content.Intent open = form.$context().getPackageManager().getLaunchIntentForPackage(form.$context().getPackageName());
        if (open != null) {
            int flags = android.os.Build.VERSION.SDK_INT >= 23 ? android.app.PendingIntent.FLAG_IMMUTABLE : 0;
            nb.setContentIntent(android.app.PendingIntent.getActivity(form.$context(), id, open, flags));
        }
        nb.setContentTitle(title).setContentText(text).setSmallIcon(android.R.drawable.ic_dialog_info).setAutoCancel(true);
        nm.notify(id, nb.build());
    }`);
        return `${ind}_notify(${int('ID', '1')}, ${javaStr(fld('CHANNEL_ID', 'my_channel'))}, ${str('TITLE', '"Notification"')}, ${str('MESSAGE', '""')});\n`;
      }
      case 'fast_android_notif_cancel':
        return bloco([
          'android.app.NotificationManager nm = (android.app.NotificationManager) form.$context().getSystemService(android.content.Context.NOTIFICATION_SERVICE);',
          `if (nm != null) nm.cancel(${int('ID', '1')});`,
        ]);
      case 'fast_android_intent_open_url':
        return bloco([
          `android.content.Intent it = new android.content.Intent(android.content.Intent.ACTION_VIEW, android.net.Uri.parse(${str('URL', '"https://appinventor.mit.edu"')}));`,
          'it.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK);',
          'try { form.$context().startActivity(it); } catch (Exception e) {}',
        ]);
      case 'fast_android_intent_share_text':
        return bloco([
          'android.content.Intent it = new android.content.Intent(android.content.Intent.ACTION_SEND);',
          'it.setType("text/plain");',
          `it.putExtra(android.content.Intent.EXTRA_TEXT, ${str('TEXT', '""')});`,
          `android.content.Intent chooser = android.content.Intent.createChooser(it, ${str('TITLE', '"Share"')});`,
          'chooser.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK);',
          'form.$context().startActivity(chooser);',
        ]);
      case 'fast_android_intent_launch_app':
        return bloco([
          `android.content.Intent it = form.$context().getPackageManager().getLaunchIntentForPackage(${str('PACKAGE', '""')});`,
          'if (it != null) {',
          '    it.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK);',
          '    form.$context().startActivity(it);',
          '}',
        ]);
      case 'fast_android_intent_send_email':
        return bloco([
          `android.content.Intent it = new android.content.Intent(android.content.Intent.ACTION_SENDTO, android.net.Uri.parse("mailto:" + ${str('TO', '""')}));`,
          `it.putExtra(android.content.Intent.EXTRA_SUBJECT, ${str('SUBJECT', '""')});`,
          `it.putExtra(android.content.Intent.EXTRA_TEXT, ${str('BODY', '""')});`,
          'it.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK);',
          'try { form.$context().startActivity(it); } catch (Exception e) {}',
        ]);
      case 'fast_android_screen_brightness':
        return bloco([
          'android.view.WindowManager.LayoutParams lp = form.$context().getWindow().getAttributes();',
          `lp.screenBrightness = (float) Math.max(0.01, Math.min(1.0, ${GEN.numero(b, 'VAL', '1.0')}));`,
          'form.$context().getWindow().setAttributes(lp);',
        ]);
      case 'fast_android_media_play':
        GEN.field('_media', '    private android.media.MediaPlayer _media;');
        GEN.helper('mediaStop', MEDIA_STOP);
        GEN.helper('mediaPlay', `    private void _mediaPlay(String uri) {
        _mediaStop();
        try {
            _media = new android.media.MediaPlayer();
            if (uri.startsWith("http") || uri.startsWith("content:") || uri.startsWith("file:")) {
                _media.setDataSource(form.$context(), android.net.Uri.parse(uri));
            } else {
                android.content.res.AssetFileDescriptor fd = form.$context().getAssets().openFd(uri);
                _media.setDataSource(fd.getFileDescriptor(), fd.getStartOffset(), fd.getLength());
                fd.close();
            }
            _media.setOnPreparedListener(new android.media.MediaPlayer.OnPreparedListener() {
                @Override
                public void onPrepared(android.media.MediaPlayer p) { p.start(); }
            });
            _media.prepareAsync();
        } catch (Exception e) {
            android.util.Log.e("FastAIX", "Media error: " + e.getMessage());
        }
    }`);
        GEN.perm('android.permission.INTERNET');
        return `${ind}_mediaPlay(${str('URI', '""')});\n`;
      case 'fast_android_media_stop':
        GEN.field('_media', '    private android.media.MediaPlayer _media;');
        GEN.helper('mediaStop', MEDIA_STOP);
        return `${ind}_mediaStop();\n`;
      case 'fast_android_file_write_private':
        return bloco([
          'try {',
          `    java.io.FileOutputStream fos = form.$context().openFileOutput(${str('FILENAME', '"data.txt"')}, android.content.Context.MODE_PRIVATE);`,
          `    fos.write(${str('CONTENT', '""')}.getBytes("UTF-8"));`,
          '    fos.close();',
          '} catch (Exception e) {',
          '    android.util.Log.e("FastAIX", "Write failed: " + e.getMessage());',
          '}',
        ]);
      case 'fast_android_permission_request':
        GEN.perm(fld('PERM', 'android.permission.CAMERA'));
        return `${ind}if (android.os.Build.VERSION.SDK_INT >= 23) form.$context().requestPermissions(new String[]{ ${javaStr(fld('PERM', 'android.permission.CAMERA'))} }, 1001);\n`;
      case 'fast_yail_dict_put': return `${ind}${valor(b, 'DICT', 'new YailDictionary()', 'YailDictionary')}.put(${val('KEY', '"key"')}, ${val('VAL', '""')});\n`;
      case 'fast_yail_dict_remove_key': return `${ind}${valor(b, 'DICT', 'new YailDictionary()', 'YailDictionary')}.remove(${val('KEY', '"key"')});\n`;
      case 'fast_map_put': return `${ind}((java.util.Map) ${val('MAP', 'new java.util.HashMap<String, Object>()')}).put(${str('KEY', '"key"')}, ${val('VAL', '""')});\n`;
      case 'fast_map_remove': return `${ind}((java.util.Map) ${val('MAP', 'new java.util.HashMap<String, Object>()')}).remove(${str('KEY', '"key"')});\n`;
      case 'fast_map_clear': return `${ind}((java.util.Map) ${val('MAP', 'new java.util.HashMap<String, Object>()')}).clear();\n`;
      case 'fast_android_sensor_start': {
        const tipo = /TYPE_[A-Z_]+/.exec(fld('TYPE', 'Sensor.TYPE_ACCELEROMETER'));
        const atraso = /SENSOR_DELAY_[A-Z]+/.exec(fld('DELAY', 'SensorManager.SENSOR_DELAY_NORMAL'));
        H.ui();
        GEN.field('_sensorManager', '    private android.hardware.SensorManager _sensorManager;');
        GEN.field('_sensorListener', '    private android.hardware.SensorEventListener _sensorListener;');
        GEN.helper('sensorStop', SENSOR_STOP);
        GEN.helper('sensorStart', `    private void _sensorStart(int type, int delay) {
        if (_sensorManager == null) _sensorManager = (android.hardware.SensorManager) form.$context().getSystemService(android.content.Context.SENSOR_SERVICE);
        if (_sensorManager == null) return;
        android.hardware.Sensor s = _sensorManager.getDefaultSensor(type);
        if (s == null) return;
        if (_sensorListener == null) {
            _sensorListener = new android.hardware.SensorEventListener() {
                @Override
                public void onSensorChanged(android.hardware.SensorEvent event) {
                    float x = event.values.length > 0 ? event.values[0] : 0f;
                    float y = event.values.length > 1 ? event.values[1] : 0f;
                    float z = event.values.length > 2 ? event.values[2] : 0f;
                    _onSensor(event.sensor.getType(), x, y, z);
                }

                @Override
                public void onAccuracyChanged(android.hardware.Sensor sensor, int accuracy) {}
            };
        }
        _sensorManager.registerListener(_sensorListener, s, delay);
    }`);
        if (!CTX.helpers.has('onSensor')) GEN.helper('onSensor', '    private void _onSensor(int type, float x, float y, float z) {\n    }');
        return `${ind}_sensorStart(android.hardware.Sensor.${tipo ? tipo[0] : 'TYPE_ACCELEROMETER'}, android.hardware.SensorManager.${atraso ? atraso[0] : 'SENSOR_DELAY_NORMAL'});\n`;
      }
      case 'fast_android_sensor_stop':
        GEN.field('_sensorManager', '    private android.hardware.SensorManager _sensorManager;');
        GEN.field('_sensorListener', '    private android.hardware.SensorEventListener _sensorListener;');
        GEN.helper('sensorStop', SENSOR_STOP);
        return `${ind}_sensorStop();\n`;
      case 'fast_chatbot_init':
      case 'fast_chatbot_add_msg':
      case 'fast_chatbot_send_async':
      case 'fast_chatbot_clear':
        return GEN.chatbotStatement ? GEN.chatbotStatement(b, ind) : `${ind}// ${t}\n`;
      case 'fast_yail_list_add_item':
      case 'fast_yail_list_remove_item':
        return `${ind}// ${t}: YailList values are read-only in Java. Build a new list with "create YailList".\n`;
      default:
        return `${ind}// ${t}\n`;
    }
  }

  const MEDIA_STOP = `    private void _mediaStop() {
        if (_media != null) {
            try { _media.stop(); } catch (Exception e) {}
            try { _media.release(); } catch (Exception e) {}
            _media = null;
        }
    }`;
  const SENSOR_STOP = `    private void _sensorStop() {
        if (_sensorManager != null && _sensorListener != null) _sensorManager.unregisterListener(_sensorListener);
    }`;

  // ---------------------------------------------------------------------------
  // Whole class
  // ---------------------------------------------------------------------------
  const TIPO_JAVA = (t) => (t === 'Map' ? 'java.util.Map<String, Object>' : t);
  function padraoDoTipo(t) {
    if (NUMERIC.has(t)) return '0';
    if (t === 'boolean') return 'false';
    if (t === 'String') return '""';
    if (t === 'YailList') return 'YailList.makeEmptyList()';
    if (t === 'YailDictionary') return 'new YailDictionary()';
    if (t === 'Map') return 'new java.util.HashMap<String, Object>()';
    return 'null';
  }
  GEN.padraoDoTipo = padraoDoTipo;

  function gerarCodigoJavaPrincipal(opts) {
    opts = opts || {};
    const P = opts.projeto || root.projetoAtivo || {};
    const workspace = opts.workspace || (typeof ws !== 'undefined' ? ws : null);
    const nome = javaIdent(P.nome || 'MyExtension', 'MyExtension');
    const pacote = String(P.pacote || 'com.example.myextension').replace(/[^A-Za-z0-9_.]/g, '');
    CTX = novoContexto(nome);
    let membros = '';
    const topo = workspace && workspace.getTopBlocks ? workspace.getTopBlocks(true).filter((bl) => !(bl.isEnabled && !bl.isEnabled())) : [];

    try {
      // 0. @Component data
      const comp = topo.find((bl) => bl.type === 'fast_component_annotation');
      if (comp) {
        P.versaoCode = Number(comp.getFieldValue('VERSION')) || P.versaoCode || 1;
        P.versaoNome = (comp.getFieldValue('VERSION_NAME') || '').trim() || P.versaoNome || '1.0';
        P.descricao = (comp.getFieldValue('DESC') || '').trim() || P.descricao || '';
        P.icone = (comp.getFieldValue('ICON') || '').trim() || P.icone || 'icon.png';
      }

      // 1. First pass: signatures used by other blocks
      topo.filter((bl) => bl.type === 'fast_event_def').forEach((eb) => {
        CTX.events.set(javaIdent(eb.getFieldValue('NAME'), 'OnEvent'), paramsDe(eb, 'PARAM'));
      });
      (workspace && workspace.getAllBlocks ? workspace.getAllBlocks(false) : []).forEach((bl) => {
        if (['fast_function_void', 'fast_function_return', 'fast_helper_method', 'fast_generic_custom_block'].includes(bl.type)) paramsDe(bl, bl.type === 'fast_generic_custom_block' ? 'INPUT' : 'ARG').forEach((a) => CTX.paramNames.add(a.name));
        if (bl.type === 'fast_event_def') paramsDe(bl, 'PARAM').forEach((a) => CTX.paramNames.add(a.name));
      });
      topo.filter((bl) => bl.type === 'fast_function_void' || bl.type === 'fast_function_return').forEach((fb) => {
        CTX.functions.set(javaIdent(fb.getFieldValue('NAME'), 'MyFunction'), { params: paramsDe(fb, 'ARG'), ret: fb.type === 'fast_function_return' ? (fb.getFieldValue('RETURN_TYPE') || 'String') : 'void' });
      });
      Object.keys(GEN.top).forEach((tipo) => {
        const g = GEN.top[tipo];
        if (g && g.prepare) topo.filter((bl) => bl.type === tipo).forEach((bl) => g.prepare(bl, GEN));
      });

      // 2. Blockly variables become Object fields
      const vars = new Set();
      (workspace && workspace.getAllBlocks ? workspace.getAllBlocks(false) : []).forEach((bl) => {
        if (['variables_get', 'variables_set', 'math_change'].includes(bl.type)) {
          const f = bl.getField('VAR');
          const txt = f && typeof f.getText === 'function' ? f.getText() : bl.getFieldValue('VAR');
          if (txt) vars.add(javaIdent(txt, 'var1'));
        }
        if (bl.type === 'fast_android_sensor_event') {
          ['X', 'Y', 'Z'].forEach((k) => { const f = bl.getField(k); const txt = f && f.getText ? f.getText() : ''; if (txt) vars.add(javaIdent(txt, 'v')); });
        }
      });
      vars.forEach((v) => GEN.field(v, `    private Object ${v} = null;`));

      // 3. Helper classes (src/<package>/helpers/*.java)
      topo.filter((bl) => bl.type === 'fast_helper_class').forEach((hb) => {
        const hNome = javaIdent(hb.getFieldValue('NAME'), 'FormatHelper');
        let metodos = '';
        for (let cur = hb.getInputTargetBlock('STACK'); cur; cur = cur.getNextBlock()) {
          if (cur.type !== 'fast_helper_method') continue;
          const mNome = javaIdent(cur.getFieldValue('NAME'), 'helperMethod');
          const ret = cur.getFieldValue('TYPE') || 'String';
          const args = paramsDe(cur, 'ARG');
          const corpo = gerarStatementsJava(cur.getInputTargetBlock('STACK'), '        ');
          const r = cur.getInputTargetBlock('RET');
          const retLinha = ret === 'void' ? '' : `        return ${r ? converter(gerarExpressaoJava(r), tipoDe(r), ret) : padraoDoTipo(ret)};\n`;
          metodos += `    public static ${ret} ${mNome}(${args.map((a) => `${TIPO_JAVA(a.type)} ${a.name}`).join(', ')}) {\n${corpo}${retLinha}    }\n\n`;
        }
        const codigo = `package ${pacote}.helpers;\n\nimport com.google.appinventor.components.runtime.util.YailList;\nimport com.google.appinventor.components.runtime.util.YailDictionary;\n\npublic class ${hNome} {\n\n${metodos || '    // Add static methods with "static method" blocks.\n'}}\n`;
        P.helpers = P.helpers || [];
        const ex = P.helpers.find((h) => h.nome === hNome);
        if (ex) ex.codigo = codigo; else P.helpers.push({ nome: hNome, codigo });
      });

      // 4. Members in workspace order
      for (const bl of topo) {
        const tipo = bl.type;
        if (GEN.top[tipo] && GEN.top[tipo].member) {
          membros += GEN.top[tipo].member(bl, GEN) || '';
          continue;
        }
        if (tipo === 'fast_function_void' || tipo === 'fast_function_return') {
          const fNome = javaIdent(bl.getFieldValue('NAME'), 'MyFunction');
          const desc = javaEscape(bl.getFieldValue('DESC') || 'Runs an action.');
          const ret = tipo === 'fast_function_return' ? (bl.getFieldValue('RETURN_TYPE') || 'String') : 'void';
          const args = paramsDe(bl, 'ARG');
          const corpo = gerarStatementsJava(bl.getInputTargetBlock('STACK'), '        ');
          let retLinha = '';
          if (ret !== 'void') {
            const r = bl.getInputTargetBlock('RETURN_VAL');
            retLinha = `        return ${r ? converter(gerarExpressaoJava(r), tipoDe(r), ret === 'Map' ? 'Object' : ret) : padraoDoTipo(ret)};\n`;
            if (ret === 'Map' && r) retLinha = `        return (java.util.Map<String, Object>) (Object) ${gerarExpressaoJava(r)};\n`;
          }
          membros += `\n    @Function("${desc}")\n    public ${TIPO_JAVA(ret)} ${fNome}(${args.map((a) => `${TIPO_JAVA(a.type)} ${a.name}`).join(', ')}) {\n${corpo}${retLinha}    }\n`;
        } else if (tipo === 'fast_property_getter') {
          const pNome = javaIdent(bl.getFieldValue('NAME'), 'MyProperty');
          const pTipo = bl.getFieldValue('TYPE') || 'String';
          const r = bl.getInputTargetBlock('VALUE');
          membros += `\n    @Property("Returns ${javaEscape(pNome)}.")\n    public ${TIPO_JAVA(pTipo)} ${pNome}() {\n        return ${r ? converter(gerarExpressaoJava(r), tipoDe(r), pTipo) : padraoDoTipo(pTipo)};\n    }\n`;
        } else if (tipo === 'fast_property_setter') {
          const pNome = javaIdent(bl.getFieldValue('NAME'), 'MyProperty');
          const param = javaIdent(bl.getFieldValue('PARAM_NAME'), 'value');
          membros += `\n    @Property("Sets ${javaEscape(pNome)}.")\n    public void ${pNome}(String ${param}) {\n${gerarStatementsJava(bl.getInputTargetBlock('STACK'), '        ')}    }\n`;
        } else if (tipo === 'fast_designer_property') {
          const pNome = javaIdent(bl.getFieldValue('NAME'), 'Enabled');
          const ed = /^PROPERTY_TYPE_[A-Z_]+$/.test(bl.getFieldValue('EDITOR_TYPE') || '') ? bl.getFieldValue('EDITOR_TYPE') : 'PROPERTY_TYPE_BOOLEAN';
          const def = String(bl.getFieldValue('DEFAULT_VAL') || '');
          const jt = ed === 'PROPERTY_TYPE_BOOLEAN' ? 'boolean' : ((ed === 'PROPERTY_TYPE_INTEGER' || ed === 'PROPERTY_TYPE_COLOR') ? 'int' : 'String');
          let ini = '""';
          if (jt === 'boolean') ini = /^true$/i.test(def) ? 'true' : 'false';
          else if (ed === 'PROPERTY_TYPE_COLOR') ini = /^&H[0-9A-F]{8}$/i.test(def) ? `(int) 0x${def.slice(2)}L` : '0xFF000000';
          else if (jt === 'int') ini = /^-?\d+$/.test(def) ? def : '0';
          else ini = javaStr(def);
          const campo = '_' + pNome.charAt(0).toLowerCase() + pNome.slice(1);
          GEN.field(campo, `    private ${jt} ${campo} = ${ini};`);
          membros += `\n    @Designer(editorType = PropertyTypeConstants.${ed}, defaultValue = ${javaStr(def)})\n    @Property(description = "Sets ${javaEscape(pNome)}.")\n    public void ${pNome}(${jt} value) {\n        ${campo} = value;\n    }\n\n    @Property(description = "Returns ${javaEscape(pNome)}.")\n    public ${jt} ${pNome}() {\n        return ${campo};\n    }\n`;
        } else if (tipo === 'fast_event_def') {
          const eNome = javaIdent(bl.getFieldValue('NAME'), 'OnEvent');
          const desc = javaEscape(bl.getFieldValue('DESC') || 'Fired when something happens.');
          const ps = CTX.events.get(eNome) || [];
          membros += `\n    @Event("${desc}")\n    public void ${eNome}(${ps.map((p) => `${TIPO_JAVA(p.type)} ${p.name}`).join(', ')}) {\n${gerarStatementsJava(bl.getInputTargetBlock('STACK'), '        ')}        EventDispatcher.dispatchEvent(this, ${javaStr(eNome)}${ps.length ? ', ' + ps.map((p) => p.name).join(', ') : ''});\n    }\n`;
        } else if (tipo === 'fast_lifecycle_initialize') {
          CTX.ctor.push(gerarStatementsJava(bl.getInputTargetBlock('STACK'), '        '));
        } else if (tipo === 'fast_lifecycle_listener') {
          const ev = { onResume: 'Resume', onPause: 'Pause', onStop: 'Stop', onDestroy: 'Destroy' }[bl.getFieldValue('EVENT')] || 'Resume';
          const corpo = gerarStatementsJava(bl.getInputTargetBlock('STACK'), '                ');
          CTX.ctor.push(`        form.registerForOn${ev}(new com.google.appinventor.components.runtime.On${ev}Listener() {\n            @Override\n            public void on${ev}() {\n${corpo}            }\n        });\n`);
        } else if (tipo === 'fast_android_sensor_event') {
          const nomeVar = (k, fb) => { const f = bl.getField(k); return javaIdent(f && f.getText ? f.getText() : fb, fb); };
          const corpo = gerarStatementsJava(bl.getInputTargetBlock('STACK'), '        ');
          CTX.helpers.set('onSensor', `    private void _onSensor(int type, float x, float y, float z) {\n        ${GEN.refCampo(nomeVar('X', 'valX'))} = (double) x;\n        ${GEN.refCampo(nomeVar('Y', 'valY'))} = (double) y;\n        ${GEN.refCampo(nomeVar('Z', 'valZ'))} = (double) z;\n${corpo}    }`);
        } else if (tipo === 'fast_generic_custom_block') {
          const label = javaIdent(bl.getFieldValue('LABEL'), 'CustomAction');
          const kind = bl.getFieldValue('BLOCK_KIND') || 'STATEMENT';
          const ret = { STRING: 'String', INT: 'int', BOOLEAN: 'boolean', YAILLIST: 'YailList', MAP: 'Object', OBJECT: 'Object' }[kind] || 'void';
          const ins = paramsDe(bl, 'INPUT');
          let tmpl = bl.getFieldValue('TEMPLATE') || '// custom';
          ins.forEach((a, i) => { tmpl = tmpl.split('%' + (i + 1)).join(a.name); });
          const corpo = ret === 'void' ? `        ${tmpl}${/[;}]\s*$/.test(tmpl) || /^\s*\/\//.test(tmpl) ? '' : ';'}\n` : `        return ${tmpl.replace(/;\s*$/, '')};\n`;
          membros += `\n    @Function("Custom action ${javaEscape(label)}.")\n    public ${ret} ${label}(${ins.map((a) => `${TIPO_JAVA(a.type)} ${a.name}`).join(', ')}) {\n${corpo}    }\n`;
        } else if (tipo === 'fast_custom_java_raw') {
          const code = (bl.getFieldValue('CODE') || '').trim();
          if (code) membros += `\n    // Custom Java member\n    ${code}\n`;
        }
      }
    } catch (err) {
      CTX.notes.push(String(err && err.stack || err));
      if (root.console) console.warn('FastAIX generator:', err);
    }

    // Permissions that blocks need go to AndroidManifest.xml
    P.permissoesAuto = Array.from(CTX.perms);

    if (!membros.trim()) {
      membros = `
    @Function("Returns the sum of two numbers.")
    public int SumNumber(int firstNumber, int secondNumber) {
        return firstNumber + secondNumber;
    }
`;
    }

    const imports = [
      'com.google.appinventor.components.annotations.Component',
      'com.google.appinventor.components.annotations.Designer',
      'com.google.appinventor.components.annotations.Event',
      'com.google.appinventor.components.annotations.Function',
      'com.google.appinventor.components.annotations.Property',
      'com.google.appinventor.components.common.PropertyTypeConstants',
      'com.google.appinventor.components.runtime.AndroidNonvisibleComponent',
      'com.google.appinventor.components.runtime.AndroidViewComponent',
      'com.google.appinventor.components.runtime.ComponentContainer',
      'com.google.appinventor.components.runtime.EventDispatcher',
      'com.google.appinventor.components.runtime.util.YailDictionary',
      'com.google.appinventor.components.runtime.util.YailList',
    ];
    const usaComponent = /\bComponent\s+[a-zA-Z_]/.test(membros.replace(/AndroidViewComponent|AndroidNonvisibleComponent/g, ''));
    if (usaComponent) imports.push('com.google.appinventor.components.runtime.Component');
    const temHelpers = Array.isArray(P.helpers) && P.helpers.length > 0;

    const campos = Array.from(CTX.fields.values()).join('\n');
    const ctor = CTX.ctor.join('');
    const helpers = Array.from(CTX.helpers.values()).join('\n\n');
    const descricao = javaEscape(P.descricao || 'Extension made with FastAIX Studio and FAST-CLI.');

    const java = `package ${pacote};

${imports.map((i) => `import ${i};`).join('\n')}
${temHelpers ? `import ${pacote}.helpers.*;\n` : ''}
@Component(
    versionName = ${javaStr(P.versaoNome || '1.0')},
    description = "${descricao}",
    iconName = ${javaStr(P.icone || 'icon.png')}
)
public class ${nome} extends AndroidNonvisibleComponent {
${campos ? '\n' + campos + '\n' : ''}
    public ${nome}(ComponentContainer container) {
        super(container.$form());
${ctor}    }
${membros}${helpers ? '\n    // ---- Helpers generated by FastAIX blocks ----\n\n' + helpers + '\n' : ''}}
`;
    const notas = CTX.notes;
    CTX = null;
    if (notas.length && root.console) console.warn('FastAIX generator notes:', notas);
    return java;
  }

  GEN.gerarClasse = gerarCodigoJavaPrincipal;
  root.gerarExpressaoJava = gerarExpressaoJava;
  root.gerarStatementsJava = gerarStatementsJava;
  root.gerarCodigoJavaPrincipal = gerarCodigoJavaPrincipal;
})(typeof window !== 'undefined' ? window : globalThis);
