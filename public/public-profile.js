(function () {
  "use strict";

  var lang = localStorage.getItem("nexora_lang") === "ar" || (!localStorage.getItem("nexora_lang") && navigator.language.toLowerCase().indexOf("ar") === 0) ? "ar" : "en";
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

  var COPY = {
    en: {
      loading: "Loading public profile...",
      error: "This public profile could not be loaded, or the QR link was revoked.",
      eyebrow: "NEXORA student",
      fallbackName: "NEXORA",
      points: "{0} points",
      navLabel: "Public student profile",
      tabTasks: "Tasks", tabBadges: "Badges", tabGroups: "Study groups", tabMessages: "Group messages",
      headingTasks: "Tasks", headingCompleted: "Completed", headingPending: "Pending",
      headingBadges: "Badges", headingGroups: "Study groups", headingMessages: "Group messages",
      noTasks: "No tasks to show yet.", noBadges: "No badges yet.", noGroups: "No study groups yet.",
      noMessages: "No messages to show yet.", privateMessages: "Messages are private.",
      publicChat: "Public chat", privateChat: "Private chat",
      members: "{0} members", due: "Due: {0}",
      footerText: "Local educational platform for future-ready learners."
    },
    ar: {
      loading: "جاري تحميل البروفايل العام...",
      error: "مش قادرين نحمل البروفايل العام، أو رابط الـ QR اتلغى.",
      eyebrow: "طالب في نكسورا",
      fallbackName: "نكسورا",
      points: "{0} نقطة",
      navLabel: "بروفايل طالب عام",
      tabTasks: "المهام", tabBadges: "الأوسمة", tabGroups: "مجموعات الدراسة", tabMessages: "رسائل المجموعة",
      headingTasks: "المهام", headingCompleted: "المكتملة", headingPending: "المعلقة",
      headingBadges: "الأوسمة", headingGroups: "مجموعات الدراسة", headingMessages: "رسائل المجموعة",
      noTasks: "مافيش مهام لسه.", noBadges: "مافيش أوسمة لسه.", noGroups: "مافيش مجموعات دراسة لسه.",
      noMessages: "مافيش رسائل لسه.", privateMessages: "الرسائل خاصة.",
      publicChat: "محادثة عامة", privateChat: "محادثة خاصة",
      members: "{0} أعضاء", due: "الموعد: {0}",
      footerText: "منصة تعليمية محلية للمتعلمين الجاهزين للمستقبل."
    }
  };
  var c = COPY[lang];
  var pollToken = "";
  var pollTimer = null;
  var lastGroupsSignature = "";
  var lastMessagesSignature = "";

  function byId(id) { return document.getElementById(id); }
  function format(template, value) { return template.replace("{0}", String(value)); }
  function make(tag, className, text) {
    var element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined && text !== null) element.textContent = String(text);
    return element;
  }
  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }
  function empty(node, message) { clear(node); node.appendChild(make("p", "pub-empty", message)); }

  function formatDate(value) {
    var raw = String(value || "").trim();
    if (!raw) return "";
    var date = new Date(raw);
    if (isNaN(date.getTime())) return raw.slice(0, 40);
    try {
      return new Intl.DateTimeFormat(lang === "ar" ? "ar-EG" : "en-GB", {
        year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit"
      }).format(date);
    } catch (error) {
      return raw.slice(0, 40);
    }
  }

  function applyCopy() {
    byId("pubNavLabel").textContent = c.navLabel;
    byId("tabTasks").textContent = c.tabTasks;
    byId("tabBadges").textContent = c.tabBadges;
    byId("tabGroups").textContent = c.tabGroups;
    byId("tabMessages").textContent = c.tabMessages;
    byId("headingTasks").textContent = c.headingTasks;
    byId("headingCompleted").textContent = c.headingCompleted;
    byId("headingPending").textContent = c.headingPending;
    byId("headingBadges").textContent = c.headingBadges;
    byId("headingGroups").textContent = c.headingGroups;
    byId("headingMessages").textContent = c.headingMessages;
    byId("pubFooterText").textContent = c.footerText;
  }

  function renderHero(profile) {
    var name = String(profile.name || "").trim() || c.fallbackName;
    byId("pubName").textContent = name;
    byId("pubEyebrow").textContent = c.eyebrow;
    byId("pubPoints").textContent = format(c.points, Number(profile.points) || 0);
    var avatar = byId("pubAvatar");
    clear(avatar);
    var image = String(profile.image || "");
    if (/^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(image)) {
      var img = make("img", "", "");
      img.src = image;
      img.alt = name;
      avatar.appendChild(img);
    } else {
      avatar.textContent = Array.from(name)[0].toLocaleUpperCase();
    }
  }

  function renderTaskList(target, tasks, isDone) {
    clear(target);
    if (!tasks.length) {
      target.appendChild(make("p", "pub-empty", c.noTasks));
      return;
    }
    tasks.forEach(function (task) {
      var item = make("article", "pub-item" + (isDone ? " done" : ""));
      var title = String(task.title || "").trim() || c.fallbackName;
      item.appendChild(make("strong", "", title));
      var description = String(task.description || "").trim();
      if (description && description !== title) item.appendChild(make("p", "", description));
      var due = String(task.dueDate || "").trim();
      if (due) {
        var meta = make("div", "pub-meta");
        meta.appendChild(make("span", "pub-pill", format(c.due, formatDate(due))));
        item.appendChild(meta);
      }
      target.appendChild(item);
    });
  }

  function renderTasks(profile) {
    renderTaskList(byId("pubCompleted"), profile.completedTasks || [], true);
    renderTaskList(byId("pubPending"), profile.pendingTasks || [], false);
  }

  function renderBadges(profile) {
    var target = byId("pubBadges");
    clear(target);
    var badges = profile.badges || [];
    if (!badges.length) {
      target.appendChild(make("p", "pub-empty", c.noBadges));
      return;
    }
    badges.forEach(function (badge) { target.appendChild(make("span", "pub-badge", badge)); });
  }

  function renderGroups(profile) {
    var target = byId("pubGroups");
    clear(target);
    var groups = profile.groups || [];
    if (!groups.length) {
      target.appendChild(make("p", "pub-empty", c.noGroups));
      return;
    }
    groups.forEach(function (group) {
      var item = make("article", "pub-item");
      var head = make("div", "pub-group-head");
      head.appendChild(make("strong", "", String(group.name || "").trim() || c.fallbackName));
      head.appendChild(make("span", "pub-pill" + (group.messagesShared ? " accent" : " muted"), group.messagesShared ? c.publicChat : c.privateChat));
      if (String(group.subject || "").trim()) head.appendChild(make("span", "pub-pill", group.subject));
      if (Number(group.memberCount) > 0) head.appendChild(make("span", "pub-pill", format(c.members, group.memberCount)));
      item.appendChild(head);
      var description = String(group.description || "").trim();
      if (description) item.appendChild(make("p", "", description));
      target.appendChild(item);
    });
  }

  function renderMessages(profile) {
    var target = byId("pubMessages");
    clear(target);
    var groups = profile.groups || [];
    var hasShared = groups.some(function (group) { return group.messagesShared === true && (group.messages || []).length > 0; });
    if (!hasShared) {
      target.appendChild(make("p", "pub-empty", groups.length ? c.privateMessages : c.noMessages));
      return;
    }
    groups.forEach(function (group) {
      if (group.messagesShared !== true) return;
      var messages = group.messages || [];
      if (!messages.length) return;
      var block = make("article", "pub-item pub-message-group-card");
      block.appendChild(make("p", "pub-message-group", group.name || c.fallbackName));
      var list = make("div", "pub-message-list");
      messages.forEach(function (message) {
        var row = make("div", "pub-message");
        var head = make("div", "pub-message-head");
        head.appendChild(make("strong", "", message.author || c.fallbackName));
        row.appendChild(head);
        row.appendChild(make("p", "", message.body || ""));
        var timestamp = String(message.timestamp || "").trim();
        var label = formatDate(timestamp);
        if (label) {
          var time = make("time", "pub-message-time", label);
          if (!isNaN(new Date(timestamp).getTime())) time.setAttribute("datetime", timestamp);
          row.appendChild(time);
        }
        list.appendChild(row);
      });
      block.appendChild(list);
      target.appendChild(block);
    });
  }

  function groupsSignature(profile) {
    return JSON.stringify((profile.groups || []).map(function (group) {
      return [group.name, group.subject, group.description, group.memberCount, group.messagesShared === true];
    }));
  }

  function messagesSignature(profile) {
    return JSON.stringify((profile.groups || []).map(function (group) {
      return [group.name, group.messagesShared === true ? (group.messages || []).map(function (message) {
        return [message.author, message.body, message.timestamp];
      }) : []];
    }));
  }

  // New messages show up while the page is open, and messages received while it
  // was closed appear as soon as it becomes visible again. They stay displayed
  // until they are removed from the source group, never on a timer.
  async function refreshPublicData() {
    if (!pollToken || document.visibilityState !== "visible") return;
    try {
      var response = await fetch("/api/public/profile/" + encodeURIComponent(pollToken), {
        cache: "no-store",
        credentials: "omit",
        headers: { Accept: "application/json" }
      });
      if (!response.ok) return;
      var result = await response.json();
      var profile = result && result.profile;
      if (!profile || typeof profile !== "object") return;
      var nextGroups = groupsSignature(profile);
      if (nextGroups !== lastGroupsSignature) {
        lastGroupsSignature = nextGroups;
        renderGroups(profile);
      }
      var nextMessages = messagesSignature(profile);
      if (nextMessages !== lastMessagesSignature) {
        lastMessagesSignature = nextMessages;
        renderMessages(profile);
      }
    } catch (error) {
      // Keep the last rendered messages on screen if a refresh fails.
    }
  }

  function startPolling() {
    if (pollTimer) return;
    pollTimer = setInterval(refreshPublicData, 10000);
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible") refreshPublicData();
    });
  }

  function showError() {
    var status = byId("pubStatus");
    status.textContent = c.error;
    status.classList.remove("hidden");
    status.classList.add("error");
    byId("pubTabs").hidden = true;
    byId("pubSections").hidden = true;
  }

  async function load() {
    applyCopy();
    var status = byId("pubStatus");
    status.textContent = c.loading;
    var match = location.pathname.match(/\/u\/([A-Za-z0-9_-]{32})\/?$/);
    if (!match) {
      showError();
      return;
    }
    pollToken = match[1];
    try {
      var response = await fetch("/api/public/profile/" + encodeURIComponent(match[1]), {
        cache: "no-store",
        credentials: "omit",
        headers: { Accept: "application/json" }
      });
      if (!response.ok) throw new Error("public profile request failed: " + response.status);
      var result = await response.json();
      var profile = result && result.profile;
      if (!profile || typeof profile !== "object") throw new Error("missing public profile payload");
      renderHero(profile);
      renderTasks(profile);
      renderBadges(profile);
      renderGroups(profile);
      renderMessages(profile);
      lastGroupsSignature = groupsSignature(profile);
      lastMessagesSignature = messagesSignature(profile);
      status.hidden = true;
      byId("pubTabs").hidden = false;
      byId("pubSections").hidden = false;
      startPolling();
    } catch (error) {
      pollToken = "";
      showError();
    }
  }

  load();
})();
