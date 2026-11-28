/* storage.js — 本地存档（进度 + 旗标 + 答题明细）
   只用 localStorage，不上传任何数据。 */
(function (global) {
  var KEY = 'statEscape.save.v2';

  function safeParse(s) {
    try { return JSON.parse(s); } catch (e) { return null; }
  }

  var Store = {
    load: function () {
      var raw = null;
      try { raw = global.localStorage.getItem(KEY); } catch (e) { return null; }
      var data = raw ? safeParse(raw) : null;
      if (!data || data.v !== 2) return null;
      return data;
    },
    save: function (data) {
      data.updatedAt = Date.now();
      try { global.localStorage.setItem(KEY, JSON.stringify(data)); return true; }
      catch (e) { return false; }
    },
    clear: function () {
      try { global.localStorage.removeItem(KEY); } catch (e) {}
    },
    exists: function () { return !!this.load(); }
  };

  global.Store = Store;
})(window);
