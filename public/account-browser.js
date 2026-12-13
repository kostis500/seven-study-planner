const SevenBrowserData = (() => {
  const { account, email, resetCount } = JSON.parse(document.getElementById('dashboard-data').textContent);
  const identity = email.toLowerCase();
  let hash = 2166136261;
  for (const ch of identity) hash = Math.imul(hash ^ ch.codePointAt(0), 16777619);
  const legacyKey = (hash >>> 0).toString(36);
  const legacyStudy = `seven:own:${legacyKey}`;
  const legacyChats = `seven:chats:${legacyKey}`;
  const originalChats = `seven:chats:account:${account}:${identity}`;
  const resetPrefix = `seven:chats:reset:${account}:`;
  const chats = resetCount ? resetPrefix + resetCount : originalChats;

  if (resetCount) {
    try {
      localStorage.removeItem(legacyStudy);
      localStorage.removeItem(legacyChats);
      localStorage.removeItem(originalChats);
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i);
        if (key?.startsWith(resetPrefix) && Number(key.slice(resetPrefix.length)) < resetCount) {
          localStorage.removeItem(key);
        }
      }
    } catch {}
  }
  return { legacyStudy, legacyChats, chats, resetCount };
})();
