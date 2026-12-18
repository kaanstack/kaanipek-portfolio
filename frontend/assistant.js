(() => {
  "use strict";

  const root = document.getElementById("vki-assistant");
  if (!root) return;

  const panel = root.querySelector(".assistant-panel");
  const toggle = root.querySelector(".assistant-toggle");
  const close = root.querySelector(".assistant-close");
  const form = root.querySelector(".assistant-form");
  const input = root.querySelector(".assistant-input");
  const messagesEl = root.querySelector(".assistant-messages");
  const suggestions = root.querySelector(".assistant-suggestions");
  const status = root.querySelector(".assistant-status");
  const sendButton = root.querySelector(".assistant-send");
  const conversation = [];
  let busy = false;
  const welcome = root.querySelector(".assistant-message-bot");
  const disclaimer = root.querySelector(".assistant-disclaimer");
  const MAX_VISIBLE_MESSAGES = 40;
  let activeProvider = "unknown";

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

  function appendSafeFormatting(container, value) {
    // Render a tiny, safe Markdown subset without injecting HTML.
    const normalized = String(value).replace(/\\\*/g, "*");
    const paragraphs = normalized.split(/\n{2,}/);
    paragraphs.forEach((paragraph, paragraphIndex) => {
      if (paragraphIndex) container.append(document.createElement("br"));
      const lines = paragraph.split("\n");
      lines.forEach((line, lineIndex) => {
        if (lineIndex) container.append(document.createElement("br"));
        const parts = line.split(/(\*\*[^*]+\*\*)/g);
        parts.forEach(part => {
          if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
            const strong = document.createElement("strong");
            strong.textContent = part.slice(2, -2);
            container.append(strong);
          } else {
            container.append(document.createTextNode(part));
          }
        });
      });
    });
  }

  function addMessage(text, who) {
    const item = document.createElement("div");
    item.className = "assistant-message assistant-message-" + who;
    if (who === "bot") appendSafeFormatting(item, text);
    else item.textContent = text;
    messagesEl.append(item);
    while (messagesEl.children.length > MAX_VISIBLE_MESSAGES) messagesEl.firstElementChild?.remove();
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return item;
  }

  function addLinkedAnswer(entry) {
    const wrapper = document.createElement("div");
    wrapper.className = "assistant-answer";
    const paragraph = document.createElement("p");
    paragraph.textContent = copy(entry.tr, entry.en);
    const link = document.createElement("a");
    link.className = "assistant-answer-link";
    link.href = entry.link;
    link.textContent = copy(entry.labelTr, entry.labelEn) + " ↗";
    link.addEventListener("click", () => setOpen(false));
    wrapper.append(paragraph, link);
    messagesEl.append(wrapper);
    while (messagesEl.children.length > MAX_VISIBLE_MESSAGES) messagesEl.firstElementChild?.remove();
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function findQuickAnswer(question) {
    const q = question.toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i");
    // Only route clear, well-known FAQ intents locally. Ambiguous claims go to the configured AI provider.
    if (/(staj|internship|intern)/i.test(q)) return knowledge[3];
    if (/(kisa bilgi|kisa bilgilendirme|bilgilendir|kendini tanit|kendini anlat|genel bilgi|kisaca anlat|kisa tanitim|introduce yourself|brief introduction|quick overview|short summary)/i.test(q)) return knowledge[0];
    if (/(iletisim|contact|e-?posta|email|mail)/i.test(q)) return knowledge[6];
    if (/(proje|project|calisma|work samples)/i.test(q)) return knowledge[2];
    if (/(teknoloji|technology|tech stack|programlama dili|programming language)/i.test(q)) return knowledge[1];
    if (/(cv|ozgecmis|resume)/i.test(q)) return knowledge[5];
    if (/(github|repo|repository)/i.test(q)) return knowledge[7];
    if (/(hangi universite|universite|university|ogrenci|student|kimdir|who is|hakkinda|about kaan)/i.test(q)) return knowledge[0];
    return null;
  }

  function setOpen(open) {
    root.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    panel.setAttribute("aria-hidden", String(!open));
    if (open) input.focus();
    else toggle.focus();
  }

  async function getAiAnswer() {
    const client = window.vkiSupabaseClient;
    if (!client?.functions?.invoke) throw new Error("assistant_unavailable");
    // Keep the model history bounded and ensure it begins with a user turn.
    // A rolling window can otherwise start with a locally answered assistant turn.
    const history = conversation.slice(-10).map(message => ({ role: message.role, content: message.content }));
    while (history.length && history[0].role !== "user") history.shift();
    if (!history.length || history[history.length - 1]?.role !== "user") {
      throw new Error("invalid_assistant_history");
    }
    const { data, error } = await client.functions.invoke("portfolio-assistant", {
      body: { messages: history }
    });
    if (error) throw error;
    if (!data || typeof data.reply !== "string" || !data.reply.trim()) {
      throw new Error("empty_assistant_response");
    }
    return data.reply.trim();
  }

  async function send(value) {
    const question = value.trim();
    if (!question || busy) return;

    addMessage(question, "user");
    conversation.push({ role: "user", content: question });
    input.value = "";
    suggestions.hidden = true;
    busy = true;
    input.disabled = true;
    sendButton.disabled = true;
    status.textContent = copy("Yanıt hazırlanıyor…", "Thinking…");
    const loading = addMessage(copy("Hızlıca hazırlıyorum", "Preparing your answer"), "bot");
    loading.classList.add("assistant-message-loading");

    try {
      const quick = findQuickAnswer(question);
      if (quick) {
        loading.remove();
        addLinkedAnswer(quick);
        conversation.push({ role: "assistant", content: copy(quick.tr, quick.en) });
        return;
      }
      const reply = await getAiAnswer();
      loading.remove();
      addMessage(reply, "bot");
      conversation.push({ role: "assistant", content: reply });
    } catch (error) {
      loading.remove();
      // Do not leave an unanswered user turn in the model history.
      // Otherwise the next request could contain consecutive user messages.
      if (conversation[conversation.length - 1]?.role === "user") conversation.pop();
      addMessage(copy(
        "Asistan şu anda yanıt veremiyor. Biraz sonra tekrar deneyebilir veya Ticket & İletişim bölümünden Kaan'a ulaşabilirsiniz.",
        "The assistant is temporarily unavailable. Please try again shortly or contact Kaan through the Ticket & Contact section."
      ), "bot");
      console.warn("Portfolio assistant request failed:", error?.message || error);
    } finally {
      busy = false;
      input.disabled = false;
      sendButton.disabled = false;
      status.textContent = copy("Yapay zekâ destekli portföy asistanı", "AI-powered portfolio assistant");
      input.focus();
    }
  }

  toggle.addEventListener("click", () => setOpen(!root.classList.contains("is-open")));
  panel.addEventListener("keydown", event => {
    if (event.key !== "Tab") return;
    const focusable = [...panel.querySelectorAll("button:not([disabled]), input:not([disabled]), a[href]")];
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
  document.addEventListener("pointerdown", event => {
    if (root.classList.contains("is-open") && !root.contains(event.target)) setOpen(false);
  });
  close.addEventListener("click", () => setOpen(false));
  form.addEventListener("submit", event => {
    event.preventDefault();
    send(input.value);
  });
  suggestions.addEventListener("click", event => {
    const button = event.target.closest("button[data-question-tr]");
    if (!button) return;
    send(copy(button.dataset.questionTr, button.dataset.questionEn));
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && root.classList.contains("is-open")) setOpen(false);
  });

  function renderPrivacyNotice() {
    let message = copy(
      "Mesajların yanıt oluşturmak için sunucu tarafında yapılandırılmış yapay zekâ sağlayıcısına iletilir. Şifre, ödeme bilgisi veya hassas, kişisel ya da gizli bilgi paylaşma.",
      "Your messages are sent to the server-configured AI provider to generate replies. Do not share passwords, payment details, or sensitive, personal, or confidential information."
    );
    let href = "";
    if (activeProvider === "gemini") {
      message = copy(
        "Mesajlar Google Gemini API'ye gönderilir. Veri kullanımı hizmet katmanına bağlıdır; ücretsiz kullanımda içerik ürün iyileştirme için kullanılabilir ve insan değerlendiricilerce incelenebilir. Hassas bilgi paylaşma.",
        "Messages are sent to the Google Gemini API. Data use depends on the service tier; on the unpaid tier, content may be used to improve products and reviewed by humans. Do not share sensitive information."
      );
      href = "https://ai.google.dev/gemini-api/terms";
    } else if (activeProvider === "cloudflare") {
      message = copy(
        "Mesajlar Cloudflare Workers AI ile işlenir. Cloudflare standart durumsuz çıkarımda içeriklerin işlem sonrası tutulmadığını ve model eğitimi için kullanılmadığını belirtir; istisnalar ve model lisansı geçerlidir. Hassas bilgi paylaşma.",
        "Messages are processed by Cloudflare Workers AI. Cloudflare says standard stateless inference content is not retained after processing or used for model training; exceptions and model licenses apply. Do not share sensitive information."
      );
      href = "https://developers.cloudflare.com/workers-ai/platform/data-usage/";
    }
    disclaimer.replaceChildren(document.createTextNode(message + " "));
    if (href) {
      const link = document.createElement("a");
      link.href = href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = copy("Veri işleme ayrıntıları", "Data handling details");
      disclaimer.append(link);
    }
  }

  async function loadProviderInfo() {
    const client = window.vkiSupabaseClient;
    if (!client?.functions?.invoke) return;
    try {
      const { data, error } = await client.functions.invoke("portfolio-assistant", { method: "GET" });
      if (!error && (data?.provider === "gemini" || data?.provider === "cloudflare")) {
        activeProvider = data.provider;
        renderPrivacyNotice();
      }
    } catch (error) {
      console.warn("Assistant provider notice could not be loaded:", error?.message || error);
    }
  }

  function renderLanguage() {
    status.textContent = copy("Yapay zekâ destekli portföy asistanı", "AI-powered portfolio assistant");
    input.placeholder = copy("Bir soru yaz...", "Ask a question...");
    root.querySelector(".assistant-title").textContent = copy("Kaan'ın Asistanı", "Kaan's Assistant");
    if (welcome) welcome.textContent = copy("Merhaba! Ben Kaan'ın dijital asistanıyım. Portföyü, projeleri ve teknik ilgi alanlarını keşfetmene yardımcı olabilirim.", "Hi! I'm Kaan's digital assistant. I can help you explore his portfolio, projects and technical interests.");
    root.querySelector(".assistant-toggle-label").textContent = copy("Kaan'a Sor", "Ask Kaan");
    renderPrivacyNotice();
    root.querySelector(".assistant-suggestions button:nth-child(1)").textContent = copy("Kaan hakkında", "About Kaan");
    root.querySelector(".assistant-suggestions button:nth-child(2)").textContent = copy("Projeler", "Projects");
    root.querySelector(".assistant-suggestions button:nth-child(3)").textContent = copy("Staj / İletişim", "Internship / Contact");
  }

  document.querySelectorAll(".lang-btn").forEach(button => button.addEventListener("click", renderLanguage));
  renderLanguage();
  loadProviderInfo();
})();