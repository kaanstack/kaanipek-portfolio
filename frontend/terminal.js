(() => {
  "use strict";

  const form = document.getElementById("portfolioTerminalForm");
  const input = document.getElementById("portfolioTerminalInput");
  const output = document.getElementById("portfolioTerminalOutput");
  if (!form || !input || !output) return;

  const isEnglish = () => document.documentElement.lang.toLowerCase().startsWith("en");
  const copy = {
    tr: {
      welcome: "Portföy terminaline bağlandın. Başlamak için help yaz.",
      help: "Komutlar: help, home, dashboard, about, experience, skills, projects, journey, github, news, contact, clear",
      home: "Ana sayfa açılıyor.",
      dashboard: "Geliştirici çalışma alanı açılıyor.",
      experience: "Deneyim bölümü açılıyor.",
      github: "GitHub etkinliği açılıyor.",
      news: "Teknoloji gündemi açılıyor.",
      about: "Ben Veysel Kaan İpek. KTO Karatay Üniversitesi Bilgisayar Mühendisliği öğrencisiyim. Kurumsal yazılım, ERP süreçleri ve sistem teknolojileri üzerine çalışıyorum.",
      skills: "Çalıştığım teknolojiler: C, HTML, CSS, JavaScript, Git, GitHub, Supabase, Linux ve Cloudflare. DevOps ve CI/CD gelişmekte olduğum ilgi alanları.",
      projects: "Öne çıkan çalışma: Prizma Yapı için stok ve envanter yönetimi. Ayrıca bu iki dilli kişisel portfolyo, teknik blog ve gelişim günlüğü üzerinde çalışıyorum.",
      journey: "Gelişim günlüğünü sayfadaki ilgili bölümde inceleyebilirsin: #development-log",
      contact: "İletişim: iletisim@kaanipek.net.tr",
      unknown: command => "Komut bulunamadı: " + command + ". Kullanılabilir komutları görmek için help yaz.",
      cleared: "Terminal temizlendi."
    },
    en: {
      welcome: "Connected to the portfolio terminal. Type help to get started.",
      help: "Commands: help, home, dashboard, about, experience, skills, projects, journey, github, news, contact, clear",
      home: "Opening the home view.",
      dashboard: "Opening the developer workspace.",
      experience: "Opening the experience section.",
      github: "Opening GitHub activity.",
      news: "Opening technology news.",
      about: "I'm Veysel Kaan İpek, a Computer Engineering student at KTO Karatay University. I focus on enterprise software, ERP processes, and systems technologies.",
      skills: "Technologies I work with: C, HTML, CSS, JavaScript, Git, GitHub, Supabase, Linux, and Cloudflare. DevOps and CI/CD are areas I'm actively exploring.",
      projects: "Featured work: inventory management for Prizma Yapı. I'm also building this bilingual portfolio, a technical blog, and a development journal.",
      journey: "Explore my development journal in the corresponding section: #development-log",
      contact: "Contact: iletisim@kaanipek.net.tr",
      unknown: command => "Command not found: " + command + ". Type help to see available commands.",
      cleared: "Terminal cleared."
    }
  };

  const addLine = (text, className = "terminal-response") => {
    const line = document.createElement("p");
    line.className = className;
    line.textContent = text;
    output.appendChild(line);
    output.scrollTop = output.scrollHeight;
  };

  const runCommand = raw => {
    const command = raw.trim().toLowerCase();
    if (!command) return;
    const language = isEnglish() ? "en" : "tr";
    const messages = copy[language];
    addLine("kaan@portfolio:~$ " + raw, "terminal-command-line");

    if (command === "clear") {
      output.replaceChildren();
      addLine(messages.cleared, "terminal-muted-line");
      return;
    }

    // Hidden shortcut: the exact "admin" command opens the existing login without bypassing authentication.
    if (command === "admin") {
      addLine(isEnglish() ? "Opening the secure management sign-in..." : "Güvenli yönetim girişi açılıyor...");
      window.location.assign("/admin.html");
      return;
    }

    const navigationCommands = {
      home: "home", dashboard: "developer-dashboard", about: "about", experience: "experience", skills: "experience",
      projects: "projects", journey: "journal", journal: "journal",
      github: "github", news: "news", contact: "contact"
    };
    if (navigationCommands[command] && typeof window.navigatePortfolio === "function") {
      addLine(messages[command] || (isEnglish() ? "Opening section..." : "Bölüm açılıyor..."));
      window.navigatePortfolio(navigationCommands[command]);
      return;
    }

    const response = messages[command];
    addLine(typeof response === "function" ? response(command) : (response || messages.unknown(command)));
  };

  form.addEventListener("submit", event => {
    event.preventDefault();
    runCommand(input.value);
    input.value = "";
    input.focus();
  });

  document.querySelectorAll("[data-terminal-command]").forEach(button => {
    button.addEventListener("click", () => {
      const command = button.getAttribute("data-terminal-command") || "";
      runCommand(command);
      input.value = "";
      input.focus();
    });
  });

  const updateLanguage = () => {
    input.placeholder = isEnglish() ? "Enter a command..." : "Bir komut yaz...";
    input.setAttribute("aria-label", isEnglish() ? "Terminal command" : "Terminal komutu");
  };
  updateLanguage();
  new MutationObserver(updateLanguage).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"]
  });
})();
