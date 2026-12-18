(() => {
  "use strict";
  const root = document.getElementById("vki-assistant");
  if (!root) return;

  const panel = root.querySelector(".assistant-panel");
  const toggle = root.querySelector(".assistant-toggle");
  const close = root.querySelector(".assistant-close");
  const form = root.querySelector(".assistant-form");
  const input = root.querySelector(".assistant-input");
  const messages = root.querySelector(".assistant-messages");
  const suggestions = root.querySelector(".assistant-suggestions");
  const status = root.querySelector(".assistant-status");
  const isEnglish = () => document.documentElement.lang.toLowerCase().startsWith("en");
  const copy = (tr, en) => isEnglish() ? en : tr;

  const knowledge = [
    { keys:["hakkında","about","kim","kaan","veysel"], tr:"Veysel Kaan İpek, KTO Karatay Üniversitesi Bilgisayar Mühendisliği öğrencisi. Kurumsal yazılım, ERP süreçleri ve sistem teknolojilerine odaklanıyor.", en:"Veysel Kaan İpek is a Computer Engineering student at KTO Karatay University, interested in enterprise software, ERP processes and systems technology.", link:"#about", labelTr:"Hakkımda", labelEn:"About" },
    { keys:["teknoloji","technology","stack","dil","languages","hangi teknoloj"], tr:"Portföyde öne çıkan alanlar: C, HTML, CSS, JavaScript, Git/GitHub, Supabase, Linux, Bash, Cloudflare, DNS/TLS ve DevOps/CI/CD.", en:"Highlighted areas include C, HTML, CSS, JavaScript, Git/GitHub, Supabase, Linux, Bash, Cloudflare, DNS/TLS and DevOps/CI/CD.", link:"#experience", labelTr:"Teknik odak", labelEn:"Tech focus" },
    { keys:["proje","project","çalışma","work"], tr:"Öne çıkan çalışmalar arasında kaanipek.net.tr bulut ve ağ altyapısı, Ticket & Talep Yönetim Sistemi ve Hacker News tabanlı Tech Radar bulunuyor.", en:"Featured work includes the kaanipek.net.tr cloud and network setup, a ticket management system, and a Hacker News-powered Tech Radar.", link:"#projects", labelTr:"Projeler", labelEn:"Projects" },
    { keys:["staj","intern","career","kariyer","işbirliği","collaboration"], tr:"Staj, kariyer fırsatı veya proje iş birliği için sitenin Ticket & İletişim bölümünden takip numaralı talep oluşturabilirsiniz.", en:"For internship opportunities, career enquiries or project collaboration, you can submit a trackable request through the Ticket & Contact section.", link:"#ticket", labelTr:"Ticket oluştur", labelEn:"Create a ticket" },
    { keys:["blog","yazı","article","gelişim","journal"], tr:"Teknik yazılar ve gelişim notları Teknik Blog ile Gelişim Günlüğü bölümlerinde yayınlanıyor.", en:"Technical articles and learning notes are available in the Technical Blog and Development Journal.", link:"/blog", labelTr:"Teknik blog", labelEn:"Technical blog" },
    { keys:["cv","özgeçmiş","resume","pdf"], tr:"Türkçe ve İngilizce CV'yi ana sayfadaki CV Görüntüle alanından inceleyebilirsiniz.", en:"You can view the Turkish and English resumes using the View CV control on the homepage.", link:"#top", labelTr:"Ana sayfa", labelEn:"Homepage" },
    { keys:["iletişim","contact","email","e-posta","mail"], tr:"E-posta: iletisim@kaanipek.net.tr. Ayrıca Ticket & İletişim bölümünden mesaj bırakabilirsiniz.", en:"Email: iletisim@kaanipek.net.tr. You can also leave a message through the Ticket & Contact section.", link:"#ticket", labelTr:"İletişim", labelEn:"Contact" },
    { keys:["github","repo","repository","kod"], tr:"Açık kaynak çalışmalarını GitHub profilinde bulabilirsiniz: github.com/kaanstack.", en:"You can explore the public code and repositories at github.com/kaanstack.", link:"https://github.com/kaanstack", labelTr:"GitHub profili", labelEn:"GitHub profile" },
    { keys:["erp","asp","kurumsal","enterprise"], tr:"Kaan'ın teknik ilgi alanları arasında ERP süreçleri, ASP tabanlı kurumsal yazılımlar ve şirket içi iş akışları bulunuyor.", en:"Kaan is interested in ERP processes, ASP-based enterprise software and internal business workflows.", link:"#experience", labelTr:"Deneyim", labelEn:"Experience" },
    { keys:["konum","nerede","location","where","üniversite","university"], tr:"Kaan, Konya'da KTO Karatay Üniversitesi Bilgisayar Mühendisliği bölümünde öğrenim görüyor.", en:"Kaan studies Computer Engineering at KTO Karatay University in Konya, Türkiye.", link:"#about", labelTr:"Hakkımda", labelEn:"About" }
  ];

  function addMessage(text, who) {
    const item = document.createElement("div");
    item.className = "assistant-message assistant-message-" + who;
    item.textContent = text;
    messages.append(item);
    messages.scrollTop = messages.scrollHeight;
  }
  function answer(question) {
    const normalize = value => value.toLocaleLowerCase(isEnglish() ? "en" : "tr").normalize("NFD").replace(/[\\u0300-\\u036f]/g, "");
    const q = normalize(question);
    const matches = knowledge
      .flatMap(entry => entry.keys.map(key => ({ entry, key: normalize(key) })))
      .filter(item => q.includes(item.key))
      .sort((a, b) => b.key.length - a.key.length);
    const found = matches[0]?.entry;
    if (found) {
      const link = document.createElement("a");
      link.className = "assistant-answer-link";
      link.href = found.link;
      link.textContent = copy(found.labelTr, found.labelEn) + " ↗";
      link.addEventListener("click", () => setOpen(false));
      const wrapper = document.createElement("div");
      wrapper.className = "assistant-answer";
      const p = document.createElement("p");
      p.textContent = copy(found.tr, found.en);
      wrapper.append(p, link);
      messages.append(wrapper);
      messages.scrollTop = messages.scrollHeight;
      return;
    }
    addMessage(copy(
      "Bu konuda doğrulanmış bir bilgim henüz yok. Kaan'a doğrudan ulaşmak veya Ticket & İletişim bölümünden mesaj bırakmak en doğru yol olacaktır.",
      "I don't have verified information about that yet. The best way to get an accurate answer is to contact Kaan directly or use the Ticket & Contact section."
    ), "bot");
  }
  function setOpen(open) {
    root.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    panel.setAttribute("aria-hidden", String(!open));
    if (open) input.focus();
    else toggle.focus();
  }
  function send(value) {
    const question = value.trim();
    if (!question) return;
    addMessage(question, "user");
    input.value = "";
    suggestions.hidden = true;
    answer(question);
  }

  toggle.addEventListener("click", () => setOpen(!root.classList.contains("is-open")));
  close.addEventListener("click", () => setOpen(false));
  form.addEventListener("submit", event => { event.preventDefault(); send(input.value); });
  suggestions.addEventListener("click", event => {
    const button = event.target.closest("button[data-question-tr]");
    if (!button) return;
    send(copy(button.dataset.questionTr, button.dataset.questionEn));
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && root.classList.contains("is-open")) setOpen(false);
  });
  function renderLanguage() {
    status.textContent = copy("Portföy asistanı", "Portfolio assistant");
    input.placeholder = copy("Bir soru yaz...", "Ask a question...");
    root.querySelector(".assistant-title").textContent = copy("Kaan'ın Asistanı", "Kaan's Assistant");
    root.querySelector(".assistant-toggle-label").textContent = copy("Kaan'a Sor", "Ask Kaan");
    root.querySelector(".assistant-disclaimer").textContent = copy("Yanıtlar portföydeki doğrulanmış bilgilere dayanır.", "Answers are based on verified portfolio information.");
    root.querySelector(".assistant-suggestions button:nth-child(1)").textContent = copy("Kaan hakkında", "About Kaan");
    root.querySelector(".assistant-suggestions button:nth-child(2)").textContent = copy("Projeler", "Projects");
    root.querySelector(".assistant-suggestions button:nth-child(3)").textContent = copy("Staj / İletişim", "Internship / Contact");
  }
  document.querySelectorAll(".lang-btn").forEach(button => button.addEventListener("click", renderLanguage));
  renderLanguage();
})();