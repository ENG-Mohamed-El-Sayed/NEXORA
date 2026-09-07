const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const copy = {
  en: {
    navHome: "Home", navPlatform: "Platform", navAbout: "About", navFeatures: "Features",
    heroKicker: "Future-ready learning for every student",
    heroTitle: "Map your future. Stay in school. Learn together.",
    heroText: "A local-first educational platform that blends career planning, study organization, student collaboration, and accessibility tools.",
    startNow: "Start now", exploreFeatures: "Explore features",
    featuresKicker: "One connected learning space", featuresTitle: "Four platforms inside NEXORA",
    futureMap: "Future Map", futureMapDesc: "Assess personality, interests, and skills to build an educational roadmap.",
    staySchool: "Stay In School", staySchoolDesc: "Track goals, weekly progress, achievements, and study streaks.",
    studentHub: "Student Hub", studentHubDesc: "Create local discussions, study groups, and question threads.",
    inclusive: "Inclusive Learning", inclusiveDesc: "Adjust font size, contrast, and reading mode for easier study.",
    dashboard: "Dashboard", points: "Points", platforms: "Platforms", enter: "Enter",
    futureIntro: "Create a practical path from who you are to where you want to go.",
    personalityPh: "Your personality style", interestsPh: "Your interests", skillsPh: "Skills you have or want",
    careerPh: "Career to explore", universityPh: "University or major to explore", buildRoadmap: "Build roadmap",
    schoolIntro: "Turn study plans into visible weekly progress.",
    hubIntro: "Ask questions, post ideas, and build study momentum locally.",
    discussionPh: "Start a discussion or ask a question", postDiscussion: "Post",
    inclusiveIntro: "Tune the interface to match your reading needs.",
    fontSize: "Font size", highContrast: "High contrast", readingMode: "Reading mode",
    footerText: "Local educational platform for future-ready learners.",
    noRoadmap: "Complete the assessment to generate your roadmap.", noPosts: "No discussions yet. Start the first one.",
    day: "day", days: "days", hourSuffix: "h", active: "Active", completed: "Completed",
    due: "Due", noDueDate: "No due date", reopen: "Reopen", complete: "Complete", edit: "Edit", delete: "Delete", cancel: "Cancel",
    noGoals: "No goals yet.", noGoalsHint: "Add a study goal to start tracking progress.", noSessions: "No sessions",
    deadline: "Deadline", noDailyTasks: "No daily tasks yet.", noDailyTasksHint: "Add a task with priority and deadline.",
    goals: "Goals", tasks: "Tasks", pomodoros: "Pomodoros", unlocked: "Unlocked", lockedRequirement: "Locked until the requirement is met",
    firstGoalCompleted: "First Goal Completed", sevenDayStreak: "7-Day Streak", fiftyTasksCompleted: "50 Tasks Completed", hundredStudyHours: "100 Study Hours",
    firstStudySessionPlanned: "First Study Session Planned", firstPomodoroFinished: "First Pomodoro Finished", weeklyProgressFull: "Weekly Progress 100%", tenGoalsCompleted: "10 Goals Completed",
    focusSession: "Focus Session", shortBreak: "Short Break", running: "Running", ready: "Ready", paused: "Paused",
    clearSchoolConfirm: "Clear Stay In School local data?", focusCompleteToast: "Focus session complete. Study time recorded.", breakCompleteToast: "Break complete. Ready for another focus session.",
    studyStreak: "Study Streak", completedGoals: "Completed Goals", todayTasks: "Today's Tasks", studyHours: "Study Hours", achievements: "Achievements",
    studyGoals: "Study Goals", studyGoalPh: "Study goal", addGoal: "Add Goal", saveGoal: "Save Goal",
    weeklyPlanner: "Weekly Planner", subjectPh: "Subject", addSession: "Add Session", saveSession: "Save Session",
    dailyTaskManager: "Daily Task Manager", dailyTaskPh: "Daily task", addTask: "Add Task", saveTask: "Save Task",
    studyTimer: "Study Timer", start: "Start", pause: "Pause", resume: "Resume", reset: "Reset",
    studyProgress: "Study Progress", clearLocalData: "Clear Local Data", weekly: "Weekly", monthly: "Monthly", completedWork: "Completed Work", studyHoursByDay: "Study Hours by Day",
    monday: "Monday", tuesday: "Tuesday", wednesday: "Wednesday", thursday: "Thursday", friday: "Friday", saturday: "Saturday", sunday: "Sunday",
    high: "High", medium: "Medium", low: "Low",
    communityLevel: "Community Level", level: "Level", groupsJoined: "Groups Joined", postsCreated: "Posts Created", questionsAsked: "Questions Asked", answersGiven: "Answers Given", communityPoints: "Community Points",
    studyGroups: "Study Groups", groupNamePh: "Group name", shortDescriptionPh: "Short description", createGroup: "Create Group", saveGroup: "Save Group",
    discussionBoard: "Discussion Board", postTitlePh: "Post title", postBodyPh: "Share an update, idea, or question", createPost: "Create Post", savePost: "Save Post",
    questionsAnswers: "Questions & Answers", searchQuestionsPh: "Search questions", questionTitlePh: "Question title", questionDetailsPh: "Explain what you need help with", askQuestion: "Ask Question", saveQuestion: "Save Question",
    notesSharing: "Notes Sharing", noteTitlePh: "Note title", noteContentPh: "Write your note", createNote: "Create Note", saveNote: "Save Note",
    resourcesLibrary: "Resources Library", resourceTitlePh: "Resource title", resourceSubjectPh: "Your subject", resourceUrlPh: "Optional link or location", saveResource: "Save Resource", rewardSystem: "Reward System", addSubject: "+ Add", subjectLimit: "You can add up to 7 subjects.", noSubjects: "No subjects yet.", noResourcesInSubject: "No resources saved for this subject yet.",
    noDescription: "No description yet.", member: "You are a member", openGroup: "Open group", leave: "Leave", join: "Join", members: "members", myProgress: "My progress", groupProgress: "Group progress", noMembersYet: "No members yet.", progressPercent: "Progress percentage", saveProgress: "Save progress", noStudyGroups: "No study groups yet.", noStudyGroupsHint: "Create the first group for your class.",
    likes: "likes", created: "Created", unlike: "Unlike", like: "Like", noReplies: "No replies yet.", replyPostPh: "Reply to this post", reply: "Reply", noPostsYet: "No posts yet.", noPostsHint: "Create a post to start the discussion board.",
    answers: "answers", asked: "Asked", bestAnswer: "Best Answer", markBest: "Mark Best", noAnswers: "No answers yet.", answerQuestionPh: "Answer this question", answer: "Answer", noMatchingQuestions: "No matching questions.", noMatchingQuestionsHint: "Ask one or change the search.",
    noSharedNotes: "No shared notes yet.", noSharedNotesHint: "Create a note and organize it by subject.", notes: "notes", savedLocally: "Saved locally without a link", noResources: "No resources saved yet.", noResourcesHint: "Press + Add to add up to 7 subjects, then save resources for them.", locked: "Locked",
    groupStarter: "Group Starter", teamPlayer: "Team Player", firstPost: "First Post", helpfulAnswer: "Helpful Answer", bestAnswerBadge: "Best Answer", noteSharer: "Note Sharer", resourceCurator: "Resource Curator", communityLeader: "Community Leader", newMember: "New Member",
    accessibilityScore: "Accessibility Score", activeFeature: "active feature", activeFeatures: "active features", fontSizeTitle: "Font Size", contrast: "Contrast", theme: "Theme", reading: "Reading", colorTheme: "Color Theme",
    on: "On", off: "Off", dark: "Dark", light: "Light", defaultTheme: "Default", accessibilitySettings: "Accessibility Settings", decrease: "Decrease", increase: "Increase", resetFont: "Reset Font",
    displayModes: "Display Modes", highContrastMode: "High Contrast Mode", darkMode: "Dark Mode", readingModeTitle: "Reading Mode", dyslexiaMode: "Dyslexia-Friendly Mode",
    colorBlindSupport: "Color Blind Support", switchInstantly: "Switch instantly", protanopia: "Protanopia", deuteranopia: "Deuteranopia", tritanopia: "Tritanopia",
    keyboardNavigation: "Keyboard Navigation", shortcutTab: "Move between controls", shortcutActivate: "Activate focused controls", shortcutIncrease: "Increase font size", shortcutDecrease: "Decrease font size", shortcutReset: "Reset font size", shortcutContrast: "Toggle high contrast", shortcutDark: "Toggle dark mode", shortcutReading: "Toggle reading mode", shortcutDyslexia: "Toggle dyslexia mode",
    readablePreview: "Readable Preview", previewTitle: "Every student deserves a clear path to learning.", previewText: "Inclusive Learning adjusts the whole Nexora interface instantly, so students can choose the text size, spacing, contrast, color support, and reading style that helps them focus.",
    currentSettings: "Current Settings", resetAll: "Reset All", enabled: "Enabled", disabled: "Disabled", dyslexiaFriendly: "Dyslexia-friendly", colorBlindTheme: "Color blind theme"
  },
  ar: {
    members: "\u0639\u0636\u0648", myProgress: "\u062a\u0642\u062f\u0645\u064a", groupProgress: "\u062a\u0642\u062f\u0645 \u0627\u0644\u0645\u062c\u0645\u0648\u0639\u0629", noMembersYet: "\u0644\u0627 \u064a\u0648\u062c\u062f \u0623\u0639\u0636\u0627\u0621 \u0628\u0639\u062f.", progressPercent: "\u0646\u0633\u0628\u0629 \u0627\u0644\u062a\u0642\u062f\u0645", saveProgress: "\u062d\u0641\u0638 \u0627\u0644\u062a\u0642\u062f\u0645",
    navHome: "الرئيسية", navPlatform: "المنصة", navAbout: "عن نكسورا", navFeatures: "المزايا",
    heroKicker: "تعلم جاهز للمستقبل لكل طالب",
    heroTitle: "ارسم مستقبلك. استمر في الدراسة. تعلم مع الآخرين.",
    heroText: "منصة تعليمية محلية تجمع تخطيط المستقبل وتنظيم الدراسة والتعاون الطلابي وأدوات الوصول.",
    startNow: "ابدأ الآن", exploreFeatures: "استكشف المزايا",
    featuresKicker: "مساحة تعلم واحدة", featuresTitle: "أربع منصات داخل NEXORA",
    futureMap: "خريطة المستقبل", futureMapDesc: "قيّم شخصيتك واهتماماتك ومهاراتك لبناء مسار تعليمي.",
    staySchool: "ابق في المدرسة", staySchoolDesc: "تابع الأهداف والتقدم الأسبوعي والإنجازات وسلسلة الدراسة.",
    studentHub: "مركز الطلاب", studentHubDesc: "أنشئ نقاشات ومجموعات دراسة وأسئلة محلية.",
    inclusive: "تعلم شامل", inclusiveDesc: "اضبط حجم الخط والتباين ووضع القراءة لتعلم أسهل.",
    dashboard: "لوحة التحكم", points: "النقاط", platforms: "المنصات", enter: "دخول",
    futureIntro: "اصنع مسارا عمليا من قدراتك الحالية إلى هدفك القادم.",
    personalityPh: "نمط شخصيتك", interestsPh: "اهتماماتك", skillsPh: "مهاراتك الحالية أو المطلوبة",
    careerPh: "مهنة تريد استكشافها", universityPh: "جامعة أو تخصص للاستكشاف", buildRoadmap: "ابن الخريطة",
    schoolIntro: "حوّل خطط الدراسة إلى تقدم أسبوعي واضح.",
    hubIntro: "اطرح الأسئلة وانشر الأفكار وابن الزخم محليا.",
    discussionPh: "ابدأ نقاشا أو اطرح سؤالا", postDiscussion: "نشر",
    inclusiveIntro: "اضبط الواجهة بما يناسب احتياجات القراءة.",
    fontSize: "حجم الخط", highContrast: "تباين عال", readingMode: "وضع القراءة",
    footerText: "منصة تعليمية محلية لطلاب مستعدين للمستقبل.",
    noRoadmap: "أكمل التقييم لإنشاء خريطتك.", noPosts: "لا توجد نقاشات بعد. ابدأ الأول.",
    day: "يوم", days: "أيام", hourSuffix: "س", active: "نشط", completed: "مكتمل",
    due: "الموعد", noDueDate: "لا يوجد موعد", reopen: "إعادة فتح", complete: "إكمال", edit: "تعديل", delete: "حذف", cancel: "إلغاء",
    noGoals: "لا توجد أهداف بعد.", noGoalsHint: "أضف هدف دراسة لبدء متابعة التقدم.", noSessions: "لا توجد جلسات",
    deadline: "الموعد النهائي", noDailyTasks: "لا توجد مهام يومية بعد.", noDailyTasksHint: "أضف مهمة مع الأولوية والموعد.",
    goals: "الأهداف", tasks: "المهام", pomodoros: "جلسات التركيز", unlocked: "مفتوح", lockedRequirement: "مغلق حتى يتحقق الشرط",
    firstGoalCompleted: "أول هدف مكتمل", sevenDayStreak: "سلسلة 7 أيام", fiftyTasksCompleted: "50 مهمة مكتملة", hundredStudyHours: "100 ساعة دراسة",
    firstStudySessionPlanned: "أول جلسة دراسة مخططة", firstPomodoroFinished: "أول جلسة تركيز مكتملة", weeklyProgressFull: "تقدم أسبوعي 100%", tenGoalsCompleted: "10 أهداف مكتملة",
    focusSession: "جلسة تركيز", shortBreak: "استراحة قصيرة", running: "قيد التشغيل", ready: "جاهز", paused: "متوقف مؤقتا",
    clearSchoolConfirm: "هل تريد مسح بيانات ابق في المدرسة المحلية؟", focusCompleteToast: "اكتملت جلسة التركيز وتم تسجيل وقت الدراسة.", breakCompleteToast: "انتهت الاستراحة. جاهز لجلسة تركيز أخرى.",
    studyStreak: "سلسلة الدراسة", completedGoals: "الأهداف المكتملة", todayTasks: "مهام اليوم", studyHours: "ساعات الدراسة", achievements: "الإنجازات",
    studyGoals: "أهداف الدراسة", studyGoalPh: "هدف الدراسة", addGoal: "إضافة هدف", saveGoal: "حفظ الهدف",
    weeklyPlanner: "المخطط الأسبوعي", subjectPh: "المادة", addSession: "إضافة جلسة", saveSession: "حفظ الجلسة",
    dailyTaskManager: "مدير المهام اليومية", dailyTaskPh: "مهمة يومية", addTask: "إضافة مهمة", saveTask: "حفظ المهمة",
    studyTimer: "مؤقت الدراسة", start: "بدء", pause: "إيقاف مؤقت", resume: "استئناف", reset: "إعادة ضبط",
    studyProgress: "تقدم الدراسة", clearLocalData: "مسح البيانات المحلية", weekly: "أسبوعي", monthly: "شهري", completedWork: "العمل المكتمل", studyHoursByDay: "ساعات الدراسة حسب اليوم",
    monday: "الاثنين", tuesday: "الثلاثاء", wednesday: "الأربعاء", thursday: "الخميس", friday: "الجمعة", saturday: "السبت", sunday: "الأحد",
    high: "عالية", medium: "متوسطة", low: "منخفضة",
    communityLevel: "مستوى المجتمع", level: "المستوى", groupsJoined: "المجموعات المنضم إليها", postsCreated: "المنشورات المنشأة", questionsAsked: "الأسئلة المطروحة", answersGiven: "الإجابات المقدمة", communityPoints: "نقاط المجتمع",
    studyGroups: "مجموعات الدراسة", groupNamePh: "اسم المجموعة", shortDescriptionPh: "وصف قصير", createGroup: "إنشاء مجموعة", saveGroup: "حفظ المجموعة",
    discussionBoard: "لوحة النقاش", postTitlePh: "عنوان المنشور", postBodyPh: "شارك تحديثا أو فكرة أو سؤالا", createPost: "إنشاء منشور", savePost: "حفظ المنشور",
    questionsAnswers: "الأسئلة والإجابات", searchQuestionsPh: "ابحث في الأسئلة", questionTitlePh: "عنوان السؤال", questionDetailsPh: "اشرح ما تحتاج مساعدة فيه", askQuestion: "طرح سؤال", saveQuestion: "حفظ السؤال",
    notesSharing: "مشاركة الملاحظات", noteTitlePh: "عنوان الملاحظة", noteContentPh: "اكتب ملاحظتك", createNote: "إنشاء ملاحظة", saveNote: "حفظ الملاحظة",
    resourcesLibrary: "مكتبة الموارد", resourceTitlePh: "عنوان المورد", resourceSubjectPh: "المادة بتاعتك", resourceUrlPh: "رابط أو مكان اختياري", saveResource: "حفظ المورد", rewardSystem: "نظام المكافآت", addSubject: "+ إضافة", subjectLimit: "يمكنك إضافة 7 مواد بالكتير.", noSubjects: "لسه مفيش مواد.", noResourcesInSubject: "لسه مفيش موارد للمادة دي.",
    noDescription: "لا يوجد وصف بعد.", member: "أنت عضو", openGroup: "مجموعة مفتوحة", leave: "مغادرة", join: "انضمام", noStudyGroups: "لا توجد مجموعات دراسة بعد.", noStudyGroupsHint: "أنشئ أول مجموعة لفصلك.",
    likes: "إعجابات", created: "تم الإنشاء", unlike: "إلغاء الإعجاب", like: "إعجاب", noReplies: "لا توجد ردود بعد.", replyPostPh: "رد على هذا المنشور", reply: "رد", noPostsYet: "لا توجد منشورات بعد.", noPostsHint: "أنشئ منشورا لبدء لوحة النقاش.",
    answers: "إجابات", asked: "تم السؤال", bestAnswer: "أفضل إجابة", markBest: "تحديد كأفضل", noAnswers: "لا توجد إجابات بعد.", answerQuestionPh: "أجب عن هذا السؤال", answer: "إجابة", noMatchingQuestions: "لا توجد أسئلة مطابقة.", noMatchingQuestionsHint: "اطرح سؤالا أو غير البحث.",
    noSharedNotes: "لا توجد ملاحظات مشتركة بعد.", noSharedNotesHint: "أنشئ ملاحظة ونظمها حسب المادة.", notes: "ملاحظات", savedLocally: "محفوظ محليا بدون رابط", noResources: "لسه مفيش موارد محفوظة.", noResourcesHint: "ادوس + إضافة وضيف لحد 7 مواد، وبعدها احفظ مواردك.", locked: "مغلق",
    groupStarter: "بادئ المجموعات", teamPlayer: "لاعب فريق", firstPost: "أول منشور", helpfulAnswer: "إجابة مفيدة", bestAnswerBadge: "أفضل إجابة", noteSharer: "مشارك الملاحظات", resourceCurator: "منظم الموارد", communityLeader: "قائد المجتمع", newMember: "عضو جديد",
    accessibilityScore: "درجة الوصول", activeFeature: "ميزة نشطة", activeFeatures: "ميزات نشطة", fontSizeTitle: "حجم الخط", contrast: "التباين", theme: "المظهر", reading: "القراءة", colorTheme: "ثيم الألوان",
    on: "تشغيل", off: "إيقاف", dark: "داكن", light: "فاتح", defaultTheme: "الافتراضي", accessibilitySettings: "إعدادات الوصول", decrease: "تصغير", increase: "تكبير", resetFont: "إعادة ضبط الخط",
    displayModes: "أوضاع العرض", highContrastMode: "وضع التباين العالي", darkMode: "الوضع الداكن", readingModeTitle: "وضع القراءة", dyslexiaMode: "وضع مناسب لعسر القراءة",
    colorBlindSupport: "دعم عمى الألوان", switchInstantly: "تبديل فوري", protanopia: "بروتانوبيا", deuteranopia: "ديوترانوبيا", tritanopia: "تريتانوبيا",
    keyboardNavigation: "التنقل بلوحة المفاتيح", shortcutTab: "التنقل بين عناصر التحكم", shortcutActivate: "تفعيل العنصر المحدد", shortcutIncrease: "تكبير حجم الخط", shortcutDecrease: "تصغير حجم الخط", shortcutReset: "إعادة ضبط حجم الخط", shortcutContrast: "تبديل التباين العالي", shortcutDark: "تبديل الوضع الداكن", shortcutReading: "تبديل وضع القراءة", shortcutDyslexia: "تبديل وضع عسر القراءة",
    readablePreview: "معاينة القراءة", previewTitle: "كل طالب يستحق طريقا واضحا للتعلم.", previewText: "يضبط تعلم شامل واجهة نكسورا بالكامل فوريا، حتى يختار الطلاب حجم النص والتباعد والتباين ودعم الألوان وأسلوب القراءة الذي يساعدهم على التركيز.",
    currentSettings: "الإعدادات الحالية", resetAll: "إعادة ضبط الكل", enabled: "مفعل", disabled: "غير مفعل", dyslexiaFriendly: "مناسب لعسر القراءة", colorBlindTheme: "ثيم عمى الألوان"
  }
};

function createGuestUser() {
  return {
    accountId: "guest",
    displayName: "NEXORA",
    profile: { displayName: "NEXORA", age: "", country: "", educationLevel: "" },
    points: 0,
    badges: ["Guest learner"],
    streak: 1,
    goals: [],
    roadmap: [],
    assessments: {},
    accessibility: { fontScale: 1, highContrast: false, readingMode: false }
  };
}

let state = {
  user: createGuestUser(),
  lang: localStorage.getItem("nexora_lang") || "en",
  accountId: null,
  authenticated: false
};
let saveAccountTimer = null;

function t(key) {
  return copy[state.lang][key] || copy.en[key] || key;
}

function tf(key, values = {}) {
  return t(key).replace(/\{(\w+)\}/g, (_, name) => values[name] ?? "");
}

function dayLabel(day) {
  return t(day.toLowerCase());
}

function priorityLabel(priority) {
  return t(priority.toLowerCase());
}

function knownBadgeLabel(badge) {
  const legacy = { "New Member": "newMember", "Group Starter": "groupStarter", "Team Player": "teamPlayer", "First Post": "firstPost", "Helpful Answer": "helpfulAnswer", "Best Answer": "bestAnswerBadge", "Note Sharer": "noteSharer", "Resource Curator": "resourceCurator", "Community Leader": "communityLeader" };
  return t(legacy[badge] || badge);
}

function applyLanguage() {
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
  $("#langToggle").textContent = state.lang === "ar" ? "English" : "العربية";
  $$("[data-i18n]").forEach((node) => { node.textContent = t(node.dataset.i18n); });
  $$("[data-i18n-placeholder]").forEach((node) => { node.placeholder = t(node.dataset.i18nPlaceholder); });
  localStorage.setItem("nexora_lang", state.lang);
}

function applyTheme() {
  const theme = localStorage.getItem("nexora_theme") || "dark";
  document.body.classList.toggle("light", theme === "light");
}

function accountPayload() {
  return { user: state.user, sis, hub, inc };
}

async function parseApiResponse(response) {
  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const body = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    if (isJson) throw new Error(body.message || `API request failed with status ${response.status}.`);
    const preview = body.trim().slice(0, 120) || response.statusText || "No response body";
    throw new Error(`API returned ${response.status} ${response.statusText || ""} as ${contentType || "unknown content type"}: ${preview}`);
  }

  if (!isJson) {
    const preview = body.trim().slice(0, 120) || "empty response";
    throw new Error(`API returned ${contentType || "unknown content type"} instead of JSON: ${preview}`);
  }

  return body;
}

async function apiRequest(url, options) {
  const response = await fetch(url, options);
  return parseApiResponse(response);
}

function saveAccountNow() {
  if (!state.authenticated || !state.accountId) return Promise.resolve();
  return apiRequest(`/api/accounts/${encodeURIComponent(state.accountId)}/save`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(accountPayload())
  }).catch((error) => {
    console.error(error);
    localStorage.setItem("nexora_pending_account_save", JSON.stringify(accountPayload()));
  });
}

function saveAccount() {
  if (!state.authenticated) return;
  clearTimeout(saveAccountTimer);
  saveAccountTimer = setTimeout(saveAccountNow, 250);
}

function applyAccountData(data) {
  state.user = { ...createGuestUser(), ...(data.user || {}) };
  state.user.profile = { ...createGuestUser().profile, ...(state.user.profile || {}) };
  state.user.badges = Array.isArray(state.user.badges) ? state.user.badges : [];
  sis = { ...sisDefault, ...(data.sis || {}) };
  hub = normalizeHub({ ...hubDefault, ...(data.hub || {}) });
  if (data.inc) inc = { ...incDefault, ...data.inc };
}

function showAuth(message = "") {
  $("#authScreen").classList.remove("hidden");
  $("#logoutButton").classList.add("hidden");
  $("#authMessage").textContent = message;
  $("#authMessage").classList.toggle("error", Boolean(message));
}

function hideAuth() {
  $("#authScreen").classList.add("hidden");
  $("#logoutButton").classList.remove("hidden");
}

$("#authForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const message = $("#authMessage");
  const data = Object.fromEntries(new FormData(form).entries());
  message.textContent = "Opening account...";
  message.classList.remove("error");
  form.querySelector("button").disabled = true;

  try {
    const result = await apiRequest("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });

    state.accountId = result.accountId;
    state.authenticated = true;
    localStorage.setItem("nexora_last_account", data.displayName.trim());
    applyAccountData(result.data || {});
    await loadSharedHub();
    hideAuth();
    renderUser();
    location.hash = "platform";
  } catch (error) {
    message.textContent = error.message;
    message.classList.add("error");
  } finally {
    form.querySelector("button").disabled = false;
  }
});

$("#logoutButton").addEventListener("click", async () => {
  await saveAccountNow();
  state.accountId = null;
  state.authenticated = false;
  state.user = createGuestUser();
  $("#platform").classList.add("hidden");
  $("#authForm").reset();
  showAuth("Logged out. Open your account again to continue.");
});

function applyAccessibility(settings = state.user?.accessibility) {
  if (typeof applyInclusiveSettings === "function") {
    applyInclusiveSettings();
    return;
  }
  if (!settings) return;
  document.documentElement.style.setProperty("--font-scale", settings.fontScale || 1);
  document.body.classList.toggle("high-contrast", Boolean(settings.highContrast));
  document.body.classList.toggle("reading-mode", Boolean(settings.readingMode));
}

function setView(view) {
  $$(".view").forEach((item) => item.classList.remove("active"));
  $(`#view-${view}`).classList.add("active");
  $$(".tab").forEach((tab) => tab.classList.toggle("active", tab.dataset.view === view));
  location.hash = "platform";
}

function renderRoadmap() {
  const list = $("#roadmapList");
  const roadmap = state.user?.roadmap || [];
  list.innerHTML = roadmap.length
    ? roadmap.map((item) => `<div class="roadmap-item">${escapeHtml(item)}</div>`).join("")
    : `<div class="roadmap-item">${t("noRoadmap")}</div>`;
}

function renderUser() {
  const displayName = state.user.profile.displayName || state.user.displayName || "NEXORA";
  $("#platform").classList.remove("hidden");
  $("#welcomeName").textContent = displayName;
  $("#pointsValue").textContent = state.user.points;
  $("#badgeList").textContent = `${state.user.badges.join(" • ")} • ${state.user.streak} ${state.user.streak === 1 ? t("day") : t("days")}`;
  applyAccessibility(state.user.accessibility);
  renderRoadmap();
  renderSchoolApp();
  renderHubApp();
  renderInclusiveApp();
}

$("#langToggle").addEventListener("click", () => {
  state.lang = state.lang === "en" ? "ar" : "en";
  applyLanguage();
  renderRoadmap();
  renderSchoolApp();
  renderHubApp();
  renderInclusiveApp();
});

$("#themeToggle").addEventListener("click", () => {
  const next = document.body.classList.contains("light") ? "dark" : "light";
  localStorage.setItem("nexora_theme", next);
  if (typeof inc !== "undefined") {
    inc.darkMode = next === "dark";
    saveInclusive();
  }
  applyTheme();
  if (typeof renderInclusiveApp === "function") renderInclusiveApp();
});

$("#heroStart").addEventListener("click", () => location.hash = "platform");
$$(".tab").forEach((tab) => tab.addEventListener("click", () => setView(tab.dataset.view)));
$$("[data-enter]").forEach((card) => card.addEventListener("click", () => setView(card.dataset.enter)));

$("#assessmentForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = Object.fromEntries(new FormData(event.currentTarget).entries());
  state.user.roadmap = [
    state.lang === "ar" ? "وضح نقاط قوتك وطريقة التعلم المناسبة لك" : "Clarify your strengths and preferred learning style",
    state.lang === "ar" ? `ابن الأساسيات لمسار ${form.career || "هدفك القادم"}` : `Build foundations for ${form.career || "your target path"}`,
    state.lang === "ar" ? "أنشئ ملف إنجازات مدرسية" : "Create a portfolio of school achievements",
    state.lang === "ar" ? "قارن بين الجامعات والمنح ومتطلبات القبول" : "Compare universities, scholarships, and admission requirements",
    state.lang === "ar" ? "راجع تقدمك شهريا وعدل خطتك" : "Review progress monthly and adjust your plan"
  ];
  state.user.points += 35;
  if (!state.user.badges.includes("Future mapper")) state.user.badges.push("Future mapper");
  saveAccount();
  renderUser();
});

document.addEventListener("mousemove", (event) => {
  const glow = $(".cursor-glow");
  glow.style.left = `${event.clientX}px`;
  glow.style.top = `${event.clientY}px`;
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => entry.target.classList.toggle("visible", entry.isIntersecting));
}, { threshold: 0.15 });
$$(".reveal").forEach((item) => observer.observe(item));

window.addEventListener("scroll", () => {
  document.body.style.backgroundPositionY = `${window.scrollY * -0.06}px`;
});

const SIS_KEY = "nexora_stay_in_school_v2";
const sisDays = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const sisFocusSeconds = 25 * 60;
const sisBreakSeconds = 5 * 60;
const sisAchievements = [
  { id: "first-goal", icon: "G1", titleKey: "firstGoalCompleted", test: (m) => m.completedGoals >= 1 },
  { id: "seven-streak", icon: "S7", titleKey: "sevenDayStreak", test: (m) => m.streak >= 7 },
  { id: "fifty-tasks", icon: "T50", titleKey: "fiftyTasksCompleted", test: (m) => m.completedTasks >= 50 },
  { id: "hundred-hours", icon: "H100", titleKey: "hundredStudyHours", test: (m) => m.studyHours >= 100 },
  { id: "first-session", icon: "P1", titleKey: "firstStudySessionPlanned", test: (m) => m.sessions >= 1 },
  { id: "first-pomodoro", icon: "F1", titleKey: "firstPomodoroFinished", test: (m) => m.finishedPomodoros >= 1 },
  { id: "weekly-master", icon: "W", titleKey: "weeklyProgressFull", test: (m) => m.weeklyProgress >= 100 },
  { id: "ten-goals", icon: "G10", titleKey: "tenGoalsCompleted", test: (m) => m.completedGoals >= 10 }
];
const sisDefault = { goals: [], sessions: [], tasks: [], timerLogs: [], activityDates: [], unlocked: [] };
let sis = loadSis();
let sisTimer = { mode: "focus", remaining: sisFocusSeconds, duration: sisFocusSeconds, interval: null, running: false, completedFocusSeconds: 0 };

function loadSis() {
  try {
    return { ...sisDefault, ...JSON.parse(localStorage.getItem(SIS_KEY)) };
  } catch {
    return structuredClone(sisDefault);
  }
}

function saveSis() {
  localStorage.setItem(SIS_KEY, JSON.stringify(sis));
  saveAccount();
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[char]));
}

function sisUid() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function sisToday(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

function sisStartOfWeek(date = new Date()) {
  const copy = new Date(date);
  const day = (copy.getDay() + 6) % 7;
  copy.setHours(0, 0, 0, 0);
  copy.setDate(copy.getDate() - day);
  return copy;
}

function sisEndOfWeek(date = new Date()) {
  const end = sisStartOfWeek(date);
  end.setDate(end.getDate() + 7);
  return end;
}

function sisInRange(value, start, end) {
  const date = value ? new Date(value) : null;
  return date && date >= start && date < end;
}

function sisMinutes(start, end) {
  if (!start || !end) return 0;
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  let minutes = (eh * 60 + em) - (sh * 60 + sm);
  return minutes < 0 ? minutes + 1440 : minutes;
}

function sisMarkActivity(date = sisToday()) {
  if (!sis.activityDates.includes(date)) sis.activityDates.push(date);
}

function sisStreak() {
  const active = new Set(sis.activityDates);
  const cursor = new Date();
  let count = 0;
  while (active.has(sisToday(cursor))) {
    count += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

function sisMetrics() {
  const now = new Date();
  const weekStart = sisStartOfWeek(now);
  const weekEnd = sisEndOfWeek(now);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const today = sisToday();
  const completedGoals = sis.goals.filter((goal) => goal.completed).length;
  const completedTasks = sis.tasks.filter((task) => task.completed).length;
  const todayTasks = sis.tasks.filter((task) => (task.deadline || "").slice(0, 10) === today);
  const plannedMinutes = sis.sessions.reduce((sum, session) => sum + sisMinutes(session.start, session.end), 0);
  const loggedMinutes = sis.timerLogs.reduce((sum, log) => sum + log.minutes, 0);
  const weeklyLogged = sis.timerLogs.filter((log) => sisInRange(log.date, weekStart, weekEnd)).reduce((sum, log) => sum + log.minutes, 0);
  const monthlyLogged = sis.timerLogs.filter((log) => sisInRange(log.date, monthStart, monthEnd)).reduce((sum, log) => sum + log.minutes, 0);
  const weeklyTasks = sis.tasks.filter((task) => sisInRange(task.deadline, weekStart, weekEnd));
  const monthlyTasks = sis.tasks.filter((task) => sisInRange(task.deadline, monthStart, monthEnd));
  const weeklyGoals = sis.goals.filter((goal) => !goal.dueDate || sisInRange(goal.dueDate, weekStart, weekEnd));
  const monthlyGoals = sis.goals.filter((goal) => !goal.dueDate || sisInRange(goal.dueDate, monthStart, monthEnd));
  const weeklyDone = weeklyTasks.filter((task) => task.completed).length + weeklyGoals.filter((goal) => goal.completed).length;
  const monthlyDone = monthlyTasks.filter((task) => task.completed).length + monthlyGoals.filter((goal) => goal.completed).length;
  const weeklyTotal = weeklyTasks.length + weeklyGoals.length;
  const monthlyTotal = monthlyTasks.length + monthlyGoals.length;
  return {
    completedGoals,
    completedTasks,
    todayTasks,
    studyHours: (plannedMinutes + loggedMinutes) / 60,
    weeklyProgress: Math.min(100, Math.round((weeklyTotal ? weeklyDone / weeklyTotal * 70 : 0) + Math.min(30, weeklyLogged / 600 * 30))),
    monthlyProgress: Math.min(100, Math.round((monthlyTotal ? monthlyDone / monthlyTotal * 70 : 0) + Math.min(30, monthlyLogged / 2400 * 30))),
    streak: sisStreak(),
    sessions: sis.sessions.length,
    finishedPomodoros: sis.timerLogs.length
  };
}

function sisToast(message) {
  const node = $("#sisToast");
  node.textContent = message;
  node.classList.add("show");
  setTimeout(() => node.classList.remove("show"), 2200);
}

function sisUnlock(metrics) {
  const before = sis.unlocked.length;
  sisAchievements.forEach((achievement) => {
    if (!sis.unlocked.includes(achievement.id) && achievement.test(metrics)) {
      sis.unlocked.push(achievement.id);
      sisToast(`${t("achievements")}: ${t(achievement.titleKey)}`);
    }
  });
  if (before !== sis.unlocked.length) saveSis();
}

function renderSchoolApp() {
  const metrics = sisMetrics();
  sisUnlock(metrics);
  $("#sisHeroStreak").textContent = `${metrics.streak} ${metrics.streak === 1 ? t("day") : t("days")}`;
  $("#sisDashGoals").textContent = metrics.completedGoals;
  $("#sisDashTasks").textContent = `${metrics.todayTasks.filter((task) => task.completed).length}/${metrics.todayTasks.length}`;
  $("#sisDashHours").textContent = `${metrics.studyHours.toFixed(1)}${t("hourSuffix")}`;
  $("#sisDashAchievements").textContent = sis.unlocked.length;
  renderSisGoals();
  renderSisCalendar();
  renderSisTasks();
  renderSisCharts(metrics);
  renderSisAchievements();
  renderSisTimer();
}

function renderSisGoals() {
  $("#sisGoalList").innerHTML = sis.goals.length ? sis.goals.map((goal) => `
    <article class="sis-item ${goal.completed ? "done" : ""}">
      <div class="sis-row"><strong>${escapeHtml(goal.title)}</strong><span class="sis-pill">${goal.completed ? t("completed") : t("active")}</span></div>
      <small>${goal.dueDate ? `${t("due")} ${goal.dueDate}` : t("noDueDate")}</small>
      <div class="sis-actions">
        <button class="ghost-button" data-sis-goal-complete="${goal.id}">${goal.completed ? t("reopen") : t("complete")}</button>
        <button class="ghost-button" data-sis-goal-edit="${goal.id}">${t("edit")}</button>
        <button class="ghost-button" data-sis-goal-delete="${goal.id}">${t("delete")}</button>
      </div>
    </article>
  `).join("") : `<article class="sis-item"><strong>${t("noGoals")}</strong><small>${t("noGoalsHint")}</small></article>`;
}

function renderSisCalendar() {
  $("#sisCalendar").innerHTML = sisDays.map((day) => {
    const sessions = sis.sessions.filter((session) => session.day === day).sort((a, b) => a.start.localeCompare(b.start));
    return `
      <article class="sis-day">
        <h4>${dayLabel(day)}</h4>
        ${sessions.length ? sessions.map((session) => `
          <div class="sis-session">
            <strong>${escapeHtml(session.subject)}</strong>
            <small>${session.start} - ${session.end}</small>
            <div class="sis-actions">
              <button class="ghost-button" data-sis-session-edit="${session.id}">${t("edit")}</button>
              <button class="ghost-button" data-sis-session-delete="${session.id}">${t("delete")}</button>
            </div>
          </div>
        `).join("") : `<small>${t("noSessions")}</small>`}
      </article>
    `;
  }).join("");
}

function renderSisTasks() {
  $("#sisTaskList").innerHTML = sis.tasks.length ? [...sis.tasks].sort((a, b) => a.deadline.localeCompare(b.deadline)).map((task) => `
    <article class="sis-item ${task.completed ? "done" : ""}">
      <div class="sis-row">
        <div><strong>${escapeHtml(task.title)}</strong><small>${t("deadline")} ${new Date(task.deadline).toLocaleString()}</small></div>
        <span class="sis-pill ${task.priority.toLowerCase()}">${priorityLabel(task.priority)}</span>
      </div>
      <div class="sis-actions">
        <button class="ghost-button" data-sis-task-complete="${task.id}">${task.completed ? t("reopen") : t("complete")}</button>
        <button class="ghost-button" data-sis-task-edit="${task.id}">${t("edit")}</button>
        <button class="ghost-button" data-sis-task-delete="${task.id}">${t("delete")}</button>
      </div>
    </article>
  `).join("") : `<article class="sis-item"><strong>${t("noDailyTasks")}</strong><small>${t("noDailyTasksHint")}</small></article>`;
}

function renderSisCharts(metrics) {
  const completed = [[t("goals"), metrics.completedGoals], [t("tasks"), metrics.completedTasks], [t("pomodoros"), metrics.finishedPomodoros]];
  const maxCompleted = Math.max(1, ...completed.map((item) => item[1]));
  $("#sisCompletionChart").innerHTML = completed.map(([label, value]) => `
    <div class="sis-bar"><span style="height:${Math.max(8, value / maxCompleted * 140)}px"></span><small>${label}<br>${value}</small></div>
  `).join("");
  const hours = sisDays.map((day) => [dayLabel(day).slice(0, 3), sis.sessions.filter((session) => session.day === day).reduce((sum, session) => sum + sisMinutes(session.start, session.end), 0) / 60]);
  const maxHours = Math.max(1, ...hours.map((item) => item[1]));
  $("#sisHoursChart").innerHTML = hours.map(([label, value]) => `
    <div class="sis-bar"><span style="height:${Math.max(8, value / maxHours * 140)}px"></span><small>${label}<br>${value.toFixed(1)}${t("hourSuffix")}</small></div>
  `).join("");
  $("#sisWeeklyRing").style.background = `conic-gradient(var(--accent) ${metrics.weeklyProgress * 3.6}deg, rgba(255,255,255,0.15) 0deg)`;
  $("#sisMonthlyRing").style.background = `conic-gradient(var(--accent-2) ${metrics.monthlyProgress * 3.6}deg, rgba(255,255,255,0.15) 0deg)`;
  $("#sisWeeklyValue").textContent = `${metrics.weeklyProgress}%`;
  $("#sisMonthlyValue").textContent = `${metrics.monthlyProgress}%`;
}

function renderSisAchievements() {
  $("#sisAchievementList").innerHTML = sisAchievements.map((achievement) => `
    <article class="sis-achievement ${sis.unlocked.includes(achievement.id) ? "unlocked" : ""}">
      <span>${achievement.icon}</span>
      <strong>${t(achievement.titleKey)}</strong>
      <small>${sis.unlocked.includes(achievement.id) ? t("unlocked") : t("lockedRequirement")}</small>
    </article>
  `).join("");
}

function renderSisTimer() {
  const min = Math.floor(sisTimer.remaining / 60).toString().padStart(2, "0");
  const sec = Math.floor(sisTimer.remaining % 60).toString().padStart(2, "0");
  const progress = ((sisTimer.duration - sisTimer.remaining) / sisTimer.duration) * 360;
  $("#sisTimerDisplay").textContent = `${min}:${sec}`;
  $("#sisTimerMode").textContent = sisTimer.mode === "focus" ? t("focusSession") : t("shortBreak");
  $("#sisTimerStatus").textContent = sisTimer.running ? t("running") : sisTimer.remaining === sisTimer.duration ? t("ready") : t("paused");
  $("#sisTimerRing").style.background = `conic-gradient(var(--accent) ${progress}deg, rgba(255,255,255,0.15) 0deg)`;
}

function sisResetForm(form, button, label) {
  form.reset();
  form.elements.id.value = "";
  form.querySelector(".primary-button").textContent = label;
  button.classList.add("hidden");
}

$("#sisGoalForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = Object.fromEntries(new FormData(form).entries());
  if (data.id) Object.assign(sis.goals.find((goal) => goal.id === data.id), { title: data.title.trim(), dueDate: data.dueDate });
  else sis.goals.unshift({ id: sisUid(), title: data.title.trim(), dueDate: data.dueDate, completed: false, createdAt: new Date().toISOString() });
  saveSis();
  sisResetForm(form, $("#sisCancelGoalEdit"), t("addGoal"));
  renderSchoolApp();
});

$("#sisGoalList").addEventListener("click", (event) => {
  const id = event.target.dataset.sisGoalComplete || event.target.dataset.sisGoalEdit || event.target.dataset.sisGoalDelete;
  if (!id) return;
  const goal = sis.goals.find((item) => item.id === id);
  if (event.target.dataset.sisGoalComplete) {
    goal.completed = !goal.completed;
    if (goal.completed) sisMarkActivity();
  }
  if (event.target.dataset.sisGoalEdit) {
    const form = $("#sisGoalForm");
    form.elements.id.value = goal.id;
    form.elements.title.value = goal.title;
    form.elements.dueDate.value = goal.dueDate || "";
    form.querySelector(".primary-button").textContent = t("saveGoal");
    $("#sisCancelGoalEdit").classList.remove("hidden");
  }
  if (event.target.dataset.sisGoalDelete) sis.goals = sis.goals.filter((item) => item.id !== id);
  saveSis();
  renderSchoolApp();
});

$("#sisCancelGoalEdit").addEventListener("click", () => sisResetForm($("#sisGoalForm"), $("#sisCancelGoalEdit"), t("addGoal")));

$("#sisSessionForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = Object.fromEntries(new FormData(form).entries());
  if (data.id) Object.assign(sis.sessions.find((session) => session.id === data.id), data);
  else {
    sis.sessions.push({ id: sisUid(), day: data.day, subject: data.subject.trim(), start: data.start, end: data.end });
    sisMarkActivity();
  }
  saveSis();
  sisResetForm(form, $("#sisCancelSessionEdit"), t("addSession"));
  renderSchoolApp();
});

$("#sisCalendar").addEventListener("click", (event) => {
  const id = event.target.dataset.sisSessionEdit || event.target.dataset.sisSessionDelete;
  if (!id) return;
  const session = sis.sessions.find((item) => item.id === id);
  if (event.target.dataset.sisSessionEdit) {
    const form = $("#sisSessionForm");
    form.elements.id.value = session.id;
    form.elements.day.value = session.day;
    form.elements.subject.value = session.subject;
    form.elements.start.value = session.start;
    form.elements.end.value = session.end;
    form.querySelector(".primary-button").textContent = t("saveSession");
    $("#sisCancelSessionEdit").classList.remove("hidden");
  }
  if (event.target.dataset.sisSessionDelete) sis.sessions = sis.sessions.filter((item) => item.id !== id);
  saveSis();
  renderSchoolApp();
});

$("#sisCancelSessionEdit").addEventListener("click", () => sisResetForm($("#sisSessionForm"), $("#sisCancelSessionEdit"), t("addSession")));

$("#sisTaskForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = Object.fromEntries(new FormData(form).entries());
  if (data.id) Object.assign(sis.tasks.find((task) => task.id === data.id), { title: data.title.trim(), priority: data.priority, deadline: data.deadline });
  else sis.tasks.unshift({ id: sisUid(), title: data.title.trim(), priority: data.priority, deadline: data.deadline, completed: false, createdAt: new Date().toISOString() });
  saveSis();
  sisResetForm(form, $("#sisCancelTaskEdit"), t("addTask"));
  renderSchoolApp();
});

$("#sisTaskList").addEventListener("click", (event) => {
  const id = event.target.dataset.sisTaskComplete || event.target.dataset.sisTaskEdit || event.target.dataset.sisTaskDelete;
  if (!id) return;
  const task = sis.tasks.find((item) => item.id === id);
  if (event.target.dataset.sisTaskComplete) {
    task.completed = !task.completed;
    if (task.completed) sisMarkActivity();
  }
  if (event.target.dataset.sisTaskEdit) {
    const form = $("#sisTaskForm");
    form.elements.id.value = task.id;
    form.elements.title.value = task.title;
    form.elements.priority.value = task.priority;
    form.elements.deadline.value = task.deadline;
    form.querySelector(".primary-button").textContent = t("saveTask");
    $("#sisCancelTaskEdit").classList.remove("hidden");
  }
  if (event.target.dataset.sisTaskDelete) sis.tasks = sis.tasks.filter((item) => item.id !== id);
  saveSis();
  renderSchoolApp();
});

$("#sisCancelTaskEdit").addEventListener("click", () => sisResetForm($("#sisTaskForm"), $("#sisCancelTaskEdit"), t("addTask")));

function sisSetTimerMode(mode) {
  sisTimer.mode = mode;
  sisTimer.duration = mode === "focus" ? sisFocusSeconds : sisBreakSeconds;
  sisTimer.remaining = sisTimer.duration;
  sisTimer.running = false;
  clearInterval(sisTimer.interval);
  renderSisTimer();
}

function sisTickTimer() {
  sisTimer.remaining -= 1;
  if (sisTimer.mode === "focus") sisTimer.completedFocusSeconds += 1;
  if (sisTimer.remaining <= 0) {
    clearInterval(sisTimer.interval);
    sisTimer.running = false;
    if (sisTimer.mode === "focus") {
      sis.timerLogs.push({ id: sisUid(), minutes: Math.round(sisTimer.completedFocusSeconds / 60), date: new Date().toISOString() });
      sisTimer.completedFocusSeconds = 0;
      sisMarkActivity();
      saveSis();
      sisToast(t("focusCompleteToast"));
      sisSetTimerMode("break");
    } else {
      sisToast(t("breakCompleteToast"));
      sisSetTimerMode("focus");
    }
    renderSchoolApp();
    return;
  }
  renderSisTimer();
}

$("#sisStartTimer").addEventListener("click", () => {
  if (sisTimer.running) return;
  sisTimer.running = true;
  sisTimer.interval = setInterval(sisTickTimer, 1000);
  renderSisTimer();
});

$("#sisPauseTimer").addEventListener("click", () => {
  if (!sisTimer.running) return;
  clearInterval(sisTimer.interval);
  sisTimer.running = false;
  renderSisTimer();
});

$("#sisResumeTimer").addEventListener("click", () => {
  if (sisTimer.running || sisTimer.remaining === sisTimer.duration) return;
  sisTimer.running = true;
  sisTimer.interval = setInterval(sisTickTimer, 1000);
  renderSisTimer();
});

$("#sisResetTimer").addEventListener("click", () => {
  sisTimer.completedFocusSeconds = 0;
  sisSetTimerMode("focus");
});

$("#sisClearData").addEventListener("click", () => {
  if (!confirm(t("clearSchoolConfirm"))) return;
  sis = structuredClone(sisDefault);
  saveSis();
  sisSetTimerMode("focus");
  renderSchoolApp();
});

const HUB_KEY = "nexora_student_hub_v1";
const HUB_SUBJECT_LIMIT = 7;
const HUB_SHARED_KEYS = ["groups", "posts", "questions", "notes", "subjects", "resources"];
const hubRewards = [
  { id: "first-group", icon: "G", titleKey: "groupStarter", test: (m) => m.groupsCreated >= 1 },
  { id: "team-player", icon: "J", titleKey: "teamPlayer", test: (m) => m.groupsJoined >= 1 },
  { id: "first-post", icon: "P", titleKey: "firstPost", test: (m) => m.postsCreated >= 1 },
  { id: "helpful-answer", icon: "A", titleKey: "helpfulAnswer", test: (m) => m.answersGiven >= 1 },
  { id: "best-answer", icon: "BA", titleKey: "bestAnswerBadge", test: (m) => m.bestAnswers >= 1 },
  { id: "note-sharer", icon: "N", titleKey: "noteSharer", test: (m) => m.notes >= 1 },
  { id: "resource-curator", icon: "R", titleKey: "resourceCurator", test: (m) => m.resources >= 1 },
  { id: "community-leader", icon: "L5", titleKey: "communityLeader", test: (m) => m.level >= 5 }
];
const hubDefault = {
  groups: [],
  joinedGroupIds: [],
  posts: [],
  questions: [],
  notes: [],
  subjects: [],
  resources: [],
  likedPostIds: [],
  points: 0,
  badges: ["New Member"],
  unlocked: []
};
let hub = loadHub();
let hubDeleted = Object.fromEntries(HUB_SHARED_KEYS.map((key) => [key, []]));

function loadHub() {
  try {
    return normalizeHub({ ...hubDefault, ...JSON.parse(localStorage.getItem(HUB_KEY)) });
  } catch {
    return structuredClone(hubDefault);
  }
}

function normalizeHub(data) {
  const hubData = { ...hubDefault, ...data };
  HUB_SHARED_KEYS.forEach((key) => {
    hubData[key] = Array.isArray(hubData[key]) ? hubData[key] : [];
  });
  hubData.joinedGroupIds = Array.isArray(hubData.joinedGroupIds) ? hubData.joinedGroupIds : [];
  hubData.groups = hubData.groups.map((group) => {
    const item = group && typeof group === "object" ? group : {};
    const seenMemberIds = new Set();
    return {
      ...item,
      members: (Array.isArray(item.members) ? item.members : []).reduce((validMembers, member) => {
        const accountId = String(member?.accountId || "").trim();
        if (!accountId || seenMemberIds.has(accountId)) return validMembers;
        seenMemberIds.add(accountId);
        validMembers.push({ ...member, accountId, displayName: String(member.displayName || "").trim().slice(0, 80), progress: Math.min(100, Math.max(0, Number(member.progress) || 0)) });
        return validMembers;
      }, [])
    };
  });
  hubData.likedPostIds = Array.isArray(hubData.likedPostIds) ? hubData.likedPostIds : [];
  hubData.badges = Array.isArray(hubData.badges) ? hubData.badges : ["New Member"];
  hubData.unlocked = Array.isArray(hubData.unlocked) ? hubData.unlocked : [];
  hubData.points = Number.isFinite(Number(hubData.points)) ? Number(hubData.points) : 0;
  hubData.posts = hubData.posts.map((post) => {
    const item = post && typeof post === "object" ? post : {};
    return {
      likes: 0,
      replies: [],
      ...item,
      likes: Number.isFinite(Number(item.likes)) ? Number(item.likes) : 0,
      replies: Array.isArray(item.replies) ? item.replies : []
    };
  });
  hubData.questions = hubData.questions.map((question) => {
    const item = question && typeof question === "object" ? question : {};
    return {
      answers: [],
      ...item,
      answers: Array.isArray(item.answers) ? item.answers : []
    };
  });
  const resourceSubjects = (hubData.resources || []).map((resource) => resource.subject || resource.category).filter(Boolean);
  hubData.subjects = [...new Set([...(hubData.subjects || []), ...resourceSubjects].map((subject) => String(subject).trim()).filter(Boolean))].slice(0, HUB_SUBJECT_LIMIT);
  return hubData;
}

function sharedHubPayload() {
  return Object.fromEntries(HUB_SHARED_KEYS.map((key) => [key, hub[key] || []]));
}

function stampHubItem(item = {}) {
  return { creatorId: state.accountId || "local", ...item };
}

function stampHubChild(item = {}) {
  return { authorId: state.accountId || "local", ...item };
}

function hubMemberIdentity() {
  const accountId = state.accountId || "local";
  return {
    accountId,
    displayName: state.user?.profile?.displayName || state.user?.displayName || accountId
  };
}

function markHubDeleted(key, id) {
  if (!hubDeleted[key]) hubDeleted[key] = [];
  if (!hubDeleted[key].includes(id)) hubDeleted[key].push(id);
}

async function loadSharedHub() {
  if (!state.authenticated) return;
  const result = await apiRequest("/api/hub");
  hub = normalizeHub({ ...hub, ...(result.hub || {}) });
  localStorage.setItem(HUB_KEY, JSON.stringify(hub));
}

function saveSharedHub() {
  if (!state.authenticated) return Promise.resolve();
  const deleted = structuredClone(hubDeleted);
  return apiRequest("/api/hub", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ accountId: state.accountId, hub: sharedHubPayload(), deleted })
  }).then((result) => {
    hub = normalizeHub({ ...hub, ...(result.hub || {}) });
    hubDeleted = Object.fromEntries(HUB_SHARED_KEYS.map((key) => [key, []]));
    localStorage.setItem(HUB_KEY, JSON.stringify(hub));
  });
}

function saveHub() {
  localStorage.setItem(HUB_KEY, JSON.stringify(hub));
  saveSharedHub().catch(console.error);
  saveAccount();
}

function hubUid() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function hubToast(message) {
  const node = $("#hubToast");
  node.textContent = message;
  node.classList.add("show");
  setTimeout(() => node.classList.remove("show"), 2200);
}

function addHubPoints(points, reason) {
  hub.points += points;
  saveHub();
  if (reason) hubToast(`+${points} ${t("points")}: ${reason}`);
}

function hubMetrics() {
  const accountId = state.accountId || "local";
  const answersGiven = hub.questions.reduce((sum, question) => sum + question.answers.filter((answer) => (answer.authorId || answer.creatorId || accountId) === accountId).length, 0);
  const bestAnswers = hub.questions.reduce((sum, question) => sum + question.answers.filter((answer) => answer.best && (answer.authorId || answer.creatorId || accountId) === accountId).length, 0);
  const level = Math.max(1, Math.floor(hub.points / 100) + 1);
  return {
    groupsCreated: hub.groups.filter((group) => (group.creatorId || accountId) === accountId).length,
    groupsJoined: hub.joinedGroupIds.length,
    postsCreated: hub.posts.filter((post) => (post.creatorId || accountId) === accountId).length,
    questionsAsked: hub.questions.filter((question) => (question.creatorId || accountId) === accountId).length,
    answersGiven,
    bestAnswers,
    notes: hub.notes.filter((note) => (note.creatorId || accountId) === accountId).length,
    resources: hub.resources.filter((resource) => (resource.creatorId || accountId) === accountId).length,
    level
  };
}

function hubUnlock(metrics) {
  const before = hub.unlocked.length;
  hubRewards.forEach((reward) => {
    if (!hub.unlocked.includes(reward.id) && reward.test(metrics)) {
      hub.unlocked.push(reward.id);
      if (!hub.badges.includes(reward.titleKey)) hub.badges.push(reward.titleKey);
      hubToast(`${t("unlocked")}: ${t(reward.titleKey)}`);
    }
  });
  if (before !== hub.unlocked.length) saveHub();
}

function renderHubApp() {
  const metrics = hubMetrics();
  hubUnlock(metrics);
  $("#hubLevel").textContent = `${t("level")} ${metrics.level}`;
  $("#hubBadges").textContent = hub.badges.map(knownBadgeLabel).join(" • ");
  $("#hubGroupsJoined").textContent = metrics.groupsJoined;
  $("#hubPostsCreated").textContent = metrics.postsCreated;
  $("#hubQuestionsAsked").textContent = metrics.questionsAsked;
  $("#hubAnswersGiven").textContent = metrics.answersGiven;
  $("#hubPoints").textContent = hub.points;
  renderHubGroups();
  renderHubPosts();
  renderHubQuestions();
  renderHubNotes();
  renderHubResources();
  renderHubRewards(metrics);
}

function renderHubGroups() {
  $("#hubGroupList").innerHTML = hub.groups.length ? hub.groups.map((group) => {
    const accountId = state.accountId || "local";
    const member = group.members.find((item) => item.accountId === accountId);
    const joined = Boolean(member) || hub.joinedGroupIds.includes(group.id);
    const membersCount = group.members.length + (joined && !member ? 1 : 0);
    const progress = member?.progress || 0;
    const membersList = group.members.length ? group.members.map((item) => `
      <div class="hub-member-progress">
        <div><strong>${escapeHtml(item.displayName || item.accountId)}</strong><span>${item.progress}%</span></div>
        <progress value="${item.progress}" max="100">${item.progress}%</progress>
      </div>
    `).join("") : `<small>${t("noMembersYet")}</small>`;
    return `
      <div class="hub-group-pair">
        <article class="hub-card">
        <div class="hub-row"><strong>${escapeHtml(group.name)}</strong><span class="hub-pill blue">${escapeHtml(group.subject)}</span></div>
        <p>${escapeHtml(group.description || t("noDescription"))}</p>
        <div class="hub-meta">
          <span class="hub-pill gold">${membersCount} ${t("members")}</span>
          <small>${joined ? t("member") : t("openGroup")}</small>
        </div>
        ${joined ? `
          <form class="hub-group-progress" data-hub-group-progress="${group.id}">
            <label for="group-progress-${group.id}">${t("myProgress")}</label>
            <input id="group-progress-${group.id}" name="progress" type="number" min="0" max="100" step="1" value="${progress}" aria-label="${t("progressPercent")}">
            <span>%</span>
            <button class="ghost-button" type="submit">${t("saveProgress")}</button>
          </form>
        ` : ""}
        <div class="hub-actions">
          <button class="ghost-button" data-hub-group-toggle="${group.id}">${joined ? t("leave") : t("join")}</button>
          <button class="ghost-button" data-hub-group-edit="${group.id}">${t("edit")}</button>
          <button class="ghost-button" data-hub-group-delete="${group.id}">${t("delete")}</button>
        </div>
        </article>
        <aside class="hub-group-members">
          <small>${t("groupProgress")}</small>
          <strong>${escapeHtml(group.name)}</strong>
          <div class="hub-members-list">${membersList}</div>
        </aside>
      </div>
    `;
  }).join("") : `<article class="hub-card"><strong>${t("noStudyGroups")}</strong><small>${t("noStudyGroupsHint")}</small></article>`;
}

function renderHubPosts() {
  $("#hubPostList").innerHTML = hub.posts.length ? hub.posts.map((post) => `
    <article class="hub-card">
      <div class="hub-row"><strong>${escapeHtml(post.title)}</strong><span class="hub-pill">${post.likes} ${t("likes")}</span></div>
      <p>${escapeHtml(post.body)}</p>
      <small>${t("created")} ${new Date(post.createdAt).toLocaleString()}</small>
      <div class="hub-actions">
        <button class="ghost-button" data-hub-post-like="${post.id}">${hub.likedPostIds.includes(post.id) ? t("unlike") : t("like")}</button>
        <button class="ghost-button" data-hub-post-edit="${post.id}">${t("edit")}</button>
        <button class="ghost-button" data-hub-post-delete="${post.id}">${t("delete")}</button>
      </div>
      <div class="hub-replies">
        ${post.replies.length ? post.replies.map((reply) => `<div class="hub-reply">${escapeHtml(reply.body)}</div>`).join("") : `<small>${t("noReplies")}</small>`}
      </div>
      <form class="hub-reply-box" data-hub-post-reply="${post.id}">
        <input name="reply" required maxlength="240" placeholder="${t("replyPostPh")}">
        <button class="ghost-button">${t("reply")}</button>
      </form>
    </article>
  `).join("") : `<article class="hub-card"><strong>${t("noPostsYet")}</strong><small>${t("noPostsHint")}</small></article>`;
}

function renderHubQuestions() {
  const query = $("#hubQuestionSearch").value.trim().toLowerCase();
  const questions = hub.questions.filter((question) => {
    const haystack = `${question.title} ${question.details}`.toLowerCase();
    return haystack.includes(query);
  });
  $("#hubQuestionList").innerHTML = questions.length ? questions.map((question) => `
    <article class="hub-card">
      <div class="hub-row"><strong>${escapeHtml(question.title)}</strong><span class="hub-pill gold">${question.answers.length} ${t("answers")}</span></div>
      <p>${escapeHtml(question.details)}</p>
      <small>${t("asked")} ${new Date(question.createdAt).toLocaleString()}</small>
      <div class="hub-actions">
        <button class="ghost-button" data-hub-question-edit="${question.id}">${t("edit")}</button>
        <button class="ghost-button" data-hub-question-delete="${question.id}">${t("delete")}</button>
      </div>
      <div class="hub-answers">
        ${question.answers.length ? question.answers.map((answer) => `
          <div class="hub-answer ${answer.best ? "best" : ""}">
            <div class="hub-row">
              <span>${escapeHtml(answer.body)}</span>
              <button class="ghost-button" data-hub-best-answer="${question.id}" data-answer-id="${answer.id}">${answer.best ? t("bestAnswer") : t("markBest")}</button>
            </div>
          </div>
        `).join("") : `<small>${t("noAnswers")}</small>`}
      </div>
      <form class="hub-answer-box" data-hub-question-answer="${question.id}">
        <input name="answer" required maxlength="300" placeholder="${t("answerQuestionPh")}">
        <button class="ghost-button">${t("answer")}</button>
      </form>
    </article>
  `).join("") : `<article class="hub-card"><strong>${t("noMatchingQuestions")}</strong><small>${t("noMatchingQuestionsHint")}</small></article>`;
}

function renderHubNotes() {
  if (!hub.notes.length) {
    $("#hubNoteList").innerHTML = `<article class="hub-card"><strong>${t("noSharedNotes")}</strong><small>${t("noSharedNotesHint")}</small></article>`;
    return;
  }
  const subjects = [...new Set(hub.notes.map((note) => note.subject))].sort();
  $("#hubNoteList").innerHTML = subjects.map((subject) => `
    <article class="hub-card">
      <div class="hub-row"><strong>${escapeHtml(subject)}</strong><span class="hub-pill blue">${hub.notes.filter((note) => note.subject === subject).length} ${t("notes")}</span></div>
      ${hub.notes.filter((note) => note.subject === subject).map((note) => `
        <div class="hub-reply">
          <div class="hub-row"><strong>${escapeHtml(note.title)}</strong><small>${new Date(note.createdAt).toLocaleDateString()}</small></div>
          <p>${escapeHtml(note.content)}</p>
          <div class="hub-actions">
            <button class="ghost-button" data-hub-note-edit="${note.id}">${t("edit")}</button>
            <button class="ghost-button" data-hub-note-delete="${note.id}">${t("delete")}</button>
          </div>
        </div>
      `).join("")}
    </article>
  `).join("");
}

function renderHubResources() {
  hub.subjects = [...new Set((hub.subjects || []).map((subject) => subject.trim()).filter(Boolean))].slice(0, HUB_SUBJECT_LIMIT);
  const subjectSelect = $("#hubResourceForm").elements.subject;
  subjectSelect.innerHTML = hub.subjects.map((subject) => `<option value="${escapeHtml(subject)}">${escapeHtml(subject)}</option>`).join("");
  $("#hubResourceForm").querySelector(".primary-button").disabled = !hub.subjects.length;
  $("#hubShowSubjectForm").disabled = hub.subjects.length >= HUB_SUBJECT_LIMIT;
  $("#hubSubjectList").innerHTML = hub.subjects.length
    ? hub.subjects.map((subject) => `<span class="hub-subject-chip">${escapeHtml(subject)}<button type="button" data-hub-subject-delete="${escapeHtml(subject)}">${t("delete")}</button></span>`).join("")
    : `<small>${t("noSubjects")}</small>`;

  if (!hub.subjects.length && !hub.resources.length) {
    $("#hubResourceList").innerHTML = `<article class="hub-card"><strong>${t("noResources")}</strong><small>${t("noResourcesHint")}</small></article>`;
    return;
  }
  const subjects = [...new Set([...hub.subjects, ...hub.resources.map((resource) => resource.subject || resource.category || t("resourcesLibrary"))])].sort();
  $("#hubResourceList").innerHTML = subjects.map((subject) => `
    <article class="hub-card">
      <div class="hub-row"><strong>${escapeHtml(subject)}</strong><span class="hub-pill">${hub.resources.filter((resource) => (resource.subject || resource.category || t("resourcesLibrary")) === subject).length}</span></div>
      ${hub.resources.filter((resource) => (resource.subject || resource.category || t("resourcesLibrary")) === subject).length ? hub.resources.filter((resource) => (resource.subject || resource.category || t("resourcesLibrary")) === subject).map((resource) => `
        <div class="hub-reply">
          <div class="hub-row"><strong>${escapeHtml(resource.title)}</strong><small>${new Date(resource.createdAt).toLocaleDateString()}</small></div>
          <small>${resource.url ? escapeHtml(resource.url) : t("savedLocally")}</small>
          <div class="hub-actions"><button class="ghost-button" data-hub-resource-delete="${resource.id}">${t("delete")}</button></div>
        </div>
      `).join("") : `<small>${t("noResourcesInSubject")}</small>`}
    </article>
  `).join("");
}

function renderHubRewards(metrics) {
  $("#hubRewardList").innerHTML = hubRewards.map((reward) => `
    <article class="hub-reward ${hub.unlocked.includes(reward.id) ? "unlocked" : ""}">
      <span>${reward.icon}</span>
      <strong>${t(reward.titleKey)}</strong>
      <small>${hub.unlocked.includes(reward.id) ? t("unlocked") : t("locked")} • ${t("level")} ${metrics.level}</small>
    </article>
  `).join("");
}

function hubResetForm(form, button, label) {
  form.reset();
  form.elements.id.value = "";
  form.querySelector(".primary-button").textContent = label;
  button.classList.add("hidden");
}

$("#hubGroupForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = Object.fromEntries(new FormData(form).entries());
  if (data.id) Object.assign(hub.groups.find((group) => group.id === data.id), { name: data.name.trim(), subject: data.subject.trim(), description: data.description.trim() });
  else {
    const member = hubMemberIdentity();
    const groupId = hubUid();
    hub.groups.unshift(stampHubItem({ id: groupId, name: data.name.trim(), subject: data.subject.trim(), description: data.description.trim(), members: [{ ...member, progress: 0, joinedAt: new Date().toISOString() }], createdAt: new Date().toISOString() }));
    if (!hub.joinedGroupIds.includes(groupId)) hub.joinedGroupIds.push(groupId);
    addHubPoints(20, t("createGroup"));
  }
  saveHub();
  hubResetForm(form, $("#hubCancelGroupEdit"), t("createGroup"));
  renderHubApp();
});

$("#hubGroupList").addEventListener("click", (event) => {
  const id = event.target.dataset.hubGroupToggle || event.target.dataset.hubGroupEdit || event.target.dataset.hubGroupDelete;
  if (!id) return;
  const group = hub.groups.find((item) => item.id === id);
  if (event.target.dataset.hubGroupToggle) {
    const joined = hub.joinedGroupIds.includes(id);
    const member = hubMemberIdentity();
    const accountId = member.accountId;
    group.members = Array.isArray(group.members) ? group.members : [];
    if (joined) {
      hub.joinedGroupIds = hub.joinedGroupIds.filter((groupId) => groupId !== id);
      group.members = group.members.filter((member) => member.accountId !== accountId);
    } else {
      hub.joinedGroupIds = [...hub.joinedGroupIds, id];
      group.members.push({ ...member, progress: 0, joinedAt: new Date().toISOString() });
    }
    if (!joined) addHubPoints(10, t("join"));
  }
  if (event.target.dataset.hubGroupEdit) {
    const form = $("#hubGroupForm");
    form.elements.id.value = group.id;
    form.elements.name.value = group.name;
    form.elements.subject.value = group.subject;
    form.elements.description.value = group.description || "";
    form.querySelector(".primary-button").textContent = t("saveGroup");
    $("#hubCancelGroupEdit").classList.remove("hidden");
  }
  if (event.target.dataset.hubGroupDelete) {
    markHubDeleted("groups", id);
    hub.groups = hub.groups.filter((item) => item.id !== id);
    hub.joinedGroupIds = hub.joinedGroupIds.filter((groupId) => groupId !== id);
  }
  saveHub();
  renderHubApp();
});

$("#hubGroupList").addEventListener("submit", (event) => {
  const form = event.target.closest("[data-hub-group-progress]");
  if (!form) return;
  event.preventDefault();
  const group = hub.groups.find((item) => item.id === form.dataset.hubGroupProgress);
  const member = group?.members?.find((item) => item.accountId === (state.accountId || "local"));
  if (!member) return;
  member.progress = Math.min(100, Math.max(0, Number(form.elements.progress.value) || 0));
  member.updatedAt = new Date().toISOString();
  saveHub();
  renderHubApp();
});

$("#hubCancelGroupEdit").addEventListener("click", () => hubResetForm($("#hubGroupForm"), $("#hubCancelGroupEdit"), t("createGroup")));

$("#hubPostForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = Object.fromEntries(new FormData(form).entries());
  if (data.id) Object.assign(hub.posts.find((post) => post.id === data.id), { title: data.title.trim(), body: data.body.trim() });
  else {
    hub.posts.unshift(stampHubItem({ id: hubUid(), title: data.title.trim(), body: data.body.trim(), likes: 0, replies: [], createdAt: new Date().toISOString() }));
    addHubPoints(15, t("createPost"));
  }
  saveHub();
  hubResetForm(form, $("#hubCancelPostEdit"), t("createPost"));
  renderHubApp();
});

$("#hubPostList").addEventListener("click", (event) => {
  const id = event.target.dataset.hubPostLike || event.target.dataset.hubPostEdit || event.target.dataset.hubPostDelete;
  if (!id) return;
  const post = hub.posts.find((item) => item.id === id);
  if (event.target.dataset.hubPostLike) {
    const liked = hub.likedPostIds.includes(id);
    hub.likedPostIds = liked ? hub.likedPostIds.filter((postId) => postId !== id) : [...hub.likedPostIds, id];
    post.likes = Math.max(0, (Number(post.likes) || 0) + (liked ? -1 : 1));
    if (!liked) addHubPoints(2, t("like"));
  }
  if (event.target.dataset.hubPostEdit) {
    const form = $("#hubPostForm");
    form.elements.id.value = post.id;
    form.elements.title.value = post.title;
    form.elements.body.value = post.body;
    form.querySelector(".primary-button").textContent = t("savePost");
    $("#hubCancelPostEdit").classList.remove("hidden");
  }
  if (event.target.dataset.hubPostDelete) {
    markHubDeleted("posts", id);
    hub.posts = hub.posts.filter((item) => item.id !== id);
  }
  saveHub();
  renderHubApp();
});

$("#hubPostList").addEventListener("submit", (event) => {
  if (!event.target.dataset.hubPostReply) return;
  event.preventDefault();
  const post = hub.posts.find((item) => item.id === event.target.dataset.hubPostReply);
  const body = new FormData(event.target).get("reply").trim();
  post.replies.push(stampHubChild({ id: hubUid(), body, createdAt: new Date().toISOString() }));
  addHubPoints(5, t("reply"));
  saveHub();
  renderHubApp();
});

$("#hubCancelPostEdit").addEventListener("click", () => hubResetForm($("#hubPostForm"), $("#hubCancelPostEdit"), t("createPost")));

$("#hubQuestionForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = Object.fromEntries(new FormData(form).entries());
  if (data.id) Object.assign(hub.questions.find((question) => question.id === data.id), { title: data.title.trim(), details: data.details.trim() });
  else {
    hub.questions.unshift(stampHubItem({ id: hubUid(), title: data.title.trim(), details: data.details.trim(), answers: [], createdAt: new Date().toISOString() }));
    addHubPoints(12, t("askQuestion"));
  }
  saveHub();
  hubResetForm(form, $("#hubCancelQuestionEdit"), t("askQuestion"));
  renderHubApp();
});

$("#hubQuestionList").addEventListener("click", (event) => {
  const id = event.target.dataset.hubQuestionEdit || event.target.dataset.hubQuestionDelete || event.target.dataset.hubBestAnswer;
  if (!id) return;
  const question = hub.questions.find((item) => item.id === id);
  if (event.target.dataset.hubQuestionEdit) {
    const form = $("#hubQuestionForm");
    form.elements.id.value = question.id;
    form.elements.title.value = question.title;
    form.elements.details.value = question.details;
    form.querySelector(".primary-button").textContent = t("saveQuestion");
    $("#hubCancelQuestionEdit").classList.remove("hidden");
  }
  if (event.target.dataset.hubQuestionDelete) {
    markHubDeleted("questions", id);
    hub.questions = hub.questions.filter((item) => item.id !== id);
  }
  if (event.target.dataset.hubBestAnswer) {
    question.answers.forEach((answer) => { answer.best = answer.id === event.target.dataset.answerId; });
    addHubPoints(10, t("bestAnswer"));
  }
  saveHub();
  renderHubApp();
});

$("#hubQuestionList").addEventListener("submit", (event) => {
  if (!event.target.dataset.hubQuestionAnswer) return;
  event.preventDefault();
  const question = hub.questions.find((item) => item.id === event.target.dataset.hubQuestionAnswer);
  const body = new FormData(event.target).get("answer").trim();
  question.answers.push(stampHubChild({ id: hubUid(), body, best: false, createdAt: new Date().toISOString() }));
  addHubPoints(8, t("answer"));
  saveHub();
  renderHubApp();
});

$("#hubQuestionSearch").addEventListener("input", renderHubQuestions);
$("#hubCancelQuestionEdit").addEventListener("click", () => hubResetForm($("#hubQuestionForm"), $("#hubCancelQuestionEdit"), t("askQuestion")));

$("#hubNoteForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = Object.fromEntries(new FormData(form).entries());
  if (data.id) Object.assign(hub.notes.find((note) => note.id === data.id), { title: data.title.trim(), subject: data.subject.trim(), content: data.content.trim() });
  else {
    hub.notes.unshift(stampHubItem({ id: hubUid(), title: data.title.trim(), subject: data.subject.trim(), content: data.content.trim(), createdAt: new Date().toISOString() }));
    addHubPoints(10, t("createNote"));
  }
  saveHub();
  hubResetForm(form, $("#hubCancelNoteEdit"), t("createNote"));
  renderHubApp();
});

$("#hubNoteList").addEventListener("click", (event) => {
  const id = event.target.dataset.hubNoteEdit || event.target.dataset.hubNoteDelete;
  if (!id) return;
  const note = hub.notes.find((item) => item.id === id);
  if (event.target.dataset.hubNoteEdit) {
    const form = $("#hubNoteForm");
    form.elements.id.value = note.id;
    form.elements.title.value = note.title;
    form.elements.subject.value = note.subject;
    form.elements.content.value = note.content;
    form.querySelector(".primary-button").textContent = t("saveNote");
    $("#hubCancelNoteEdit").classList.remove("hidden");
  }
  if (event.target.dataset.hubNoteDelete) {
    markHubDeleted("notes", id);
    hub.notes = hub.notes.filter((item) => item.id !== id);
  }
  saveHub();
  renderHubApp();
});

$("#hubCancelNoteEdit").addEventListener("click", () => hubResetForm($("#hubNoteForm"), $("#hubCancelNoteEdit"), t("createNote")));

$("#hubShowSubjectForm").addEventListener("click", () => {
  if (hub.subjects.length >= HUB_SUBJECT_LIMIT) {
    hubToast(t("subjectLimit"));
    return;
  }
  $("#hubSubjectForm").classList.remove("hidden");
  $("#hubSubjectForm").elements.subject.focus();
});

$("#hubCancelSubject").addEventListener("click", () => {
  $("#hubSubjectForm").reset();
  $("#hubSubjectForm").classList.add("hidden");
});

$("#hubSubjectForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const subject = new FormData(event.currentTarget).get("subject").trim();
  if (!subject) return;
  if (hub.subjects.length >= HUB_SUBJECT_LIMIT && !hub.subjects.includes(subject)) {
    hubToast(t("subjectLimit"));
    return;
  }
  if (!hub.subjects.includes(subject)) hub.subjects.push(subject);
  event.currentTarget.reset();
  event.currentTarget.classList.add("hidden");
  saveHub();
  renderHubApp();
});

$("#hubSubjectList").addEventListener("click", (event) => {
  const subject = event.target.dataset.hubSubjectDelete;
  if (!subject) return;
  markHubDeleted("subjects", subject);
  hub.resources.filter((resource) => (resource.subject || resource.category) === subject).forEach((resource) => markHubDeleted("resources", resource.id));
  hub.subjects = hub.subjects.filter((item) => item !== subject);
  hub.resources = hub.resources.filter((resource) => (resource.subject || resource.category) !== subject);
  saveHub();
  renderHubApp();
});

$("#hubResourceForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.currentTarget).entries());
  if (!hub.subjects.includes(data.subject)) return;
  hub.resources.unshift(stampHubItem({ id: hubUid(), subject: data.subject, title: data.title.trim(), url: data.url.trim(), createdAt: new Date().toISOString() }));
  addHubPoints(8, t("saveResource"));
  event.currentTarget.reset();
  saveHub();
  renderHubApp();
});

$("#hubResourceList").addEventListener("click", (event) => {
  if (!event.target.dataset.hubResourceDelete) return;
  markHubDeleted("resources", event.target.dataset.hubResourceDelete);
  hub.resources = hub.resources.filter((resource) => resource.id !== event.target.dataset.hubResourceDelete);
  saveHub();
  renderHubApp();
});

const INC_KEY = "nexora_inclusive_learning_v1";
const incDefault = {
  fontScale: 1,
  highContrast: false,
  darkMode: (localStorage.getItem("nexora_theme") || "dark") === "dark",
  readingMode: false,
  dyslexiaMode: false,
  colorTheme: "default"
};
let inc = loadInclusive();

function loadInclusive() {
  try {
    return { ...incDefault, ...JSON.parse(localStorage.getItem(INC_KEY)) };
  } catch {
    return structuredClone(incDefault);
  }
}

function saveInclusive() {
  localStorage.setItem(INC_KEY, JSON.stringify(inc));
  localStorage.setItem("nexora_theme", inc.darkMode ? "dark" : "light");
  saveAccount();
}

function inclusiveActiveFeatures() {
  return [
    inc.fontScale !== 1,
    inc.highContrast,
    inc.darkMode,
    inc.readingMode,
    inc.dyslexiaMode,
    inc.colorTheme !== "default"
  ].filter(Boolean).length;
}

function accessibilityScore() {
  const active = inclusiveActiveFeatures();
  return Math.min(100, Math.round((active / 6) * 100));
}

function colorThemeLabel(value = inc.colorTheme) {
  const keys = { default: "defaultTheme", protanopia: "protanopia", deuteranopia: "deuteranopia", tritanopia: "tritanopia" };
  return t(keys[value] || "defaultTheme");
}

function applyInclusiveSettings() {
  document.documentElement.style.setProperty("--font-scale", inc.fontScale);
  document.body.classList.toggle("high-contrast", inc.highContrast);
  document.body.classList.toggle("reading-mode", inc.readingMode);
  document.body.classList.toggle("inc-dyslexia", inc.dyslexiaMode);
  document.body.classList.toggle("light", !inc.darkMode);
  ["default", "protanopia", "deuteranopia", "tritanopia"].forEach((theme) => {
    document.body.classList.toggle(`inc-${theme}`, theme !== "default" && inc.colorTheme === theme);
  });
}

function renderInclusiveApp() {
  applyInclusiveSettings();
  const active = inclusiveActiveFeatures();
  $("#incScore").textContent = `${accessibilityScore()}%`;
  $("#incActiveCount").textContent = `${active} ${active === 1 ? t("activeFeature") : t("activeFeatures")}`;
  $("#incFontValue").textContent = `${Math.round(inc.fontScale * 100)}%`;
  $("#incContrastValue").textContent = inc.highContrast ? t("on") : t("off");
  $("#incThemeValue").textContent = inc.darkMode ? t("dark") : t("light");
  $("#incReadingValue").textContent = inc.readingMode ? t("on") : t("off");
  $("#incColorValue").textContent = colorThemeLabel();
  $("#incFontRange").value = inc.fontScale;
  $("#incHighContrast").checked = inc.highContrast;
  $("#incDarkMode").checked = inc.darkMode;
  $("#incReadingMode").checked = inc.readingMode;
  $("#incDyslexiaMode").checked = inc.dyslexiaMode;
  $$(".inc-theme").forEach((button) => button.classList.toggle("active", button.dataset.incTheme === inc.colorTheme));
  $("#incCurrentSettings").innerHTML = [
    [t("fontSizeTitle"), `${Math.round(inc.fontScale * 100)}%`],
    [t("highContrast"), inc.highContrast ? t("enabled") : t("disabled")],
    [t("darkMode"), inc.darkMode ? t("enabled") : t("disabled")],
    [t("readingModeTitle"), inc.readingMode ? t("enabled") : t("disabled")],
    [t("dyslexiaFriendly"), inc.dyslexiaMode ? t("enabled") : t("disabled")],
    [t("colorBlindTheme"), colorThemeLabel()]
  ].map(([label, value]) => `<div><strong>${label}</strong><span>${value}</span></div>`).join("");
}

function updateInclusive(mutator) {
  mutator();
  inc.fontScale = Math.min(1.6, Math.max(0.85, Number(inc.fontScale.toFixed(2))));
  saveInclusive();
  renderInclusiveApp();
}

$("#incIncreaseFont").addEventListener("click", () => updateInclusive(() => { inc.fontScale += 0.05; }));
$("#incDecreaseFont").addEventListener("click", () => updateInclusive(() => { inc.fontScale -= 0.05; }));
$("#incResetFont").addEventListener("click", () => updateInclusive(() => { inc.fontScale = 1; }));
$("#incFontRange").addEventListener("input", (event) => updateInclusive(() => { inc.fontScale = Number(event.target.value); }));
$("#incHighContrast").addEventListener("change", (event) => updateInclusive(() => { inc.highContrast = event.target.checked; }));
$("#incDarkMode").addEventListener("change", (event) => updateInclusive(() => { inc.darkMode = event.target.checked; }));
$("#incReadingMode").addEventListener("change", (event) => updateInclusive(() => { inc.readingMode = event.target.checked; }));
$("#incDyslexiaMode").addEventListener("change", (event) => updateInclusive(() => { inc.dyslexiaMode = event.target.checked; }));

$("#incColorThemes").addEventListener("click", (event) => {
  if (!event.target.closest("[data-inc-theme]")) return;
  const button = event.target.closest("[data-inc-theme]");
  updateInclusive(() => { inc.colorTheme = button.dataset.incTheme; });
});

$("#incResetAll").addEventListener("click", () => {
  inc = structuredClone(incDefault);
  saveInclusive();
  renderInclusiveApp();
});

document.addEventListener("keydown", (event) => {
  const tag = event.target.tagName;
  if (["INPUT", "TEXTAREA", "SELECT"].includes(tag) || event.target.isContentEditable) return;
  const key = event.key.toLowerCase();
  if (key === "+" || key === "=") {
    event.preventDefault();
    updateInclusive(() => { inc.fontScale += 0.05; });
  }
  if (key === "-") {
    event.preventDefault();
    updateInclusive(() => { inc.fontScale -= 0.05; });
  }
  if (key === "0") {
    event.preventDefault();
    updateInclusive(() => { inc.fontScale = 1; });
  }
  if (key === "h") updateInclusive(() => { inc.highContrast = !inc.highContrast; });
  if (key === "d") updateInclusive(() => { inc.darkMode = !inc.darkMode; });
  if (key === "r") updateInclusive(() => { inc.readingMode = !inc.readingMode; });
  if (key === "y") updateInclusive(() => { inc.dyslexiaMode = !inc.dyslexiaMode; });
});

function boot() {
  applyTheme();
  applyLanguage();
  const lastAccount = localStorage.getItem("nexora_last_account") || "";
  $("#authForm").elements.displayName.value = lastAccount;
  $("#platform").classList.add("hidden");
  showAuth();
}

boot();
