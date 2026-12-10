/* =========================================================
   UQZERA CODE QUEST — Certificate Renderer & Exporter (ES6)
   ========================================================= */

function $(id) {
  return document.getElementById(id);
}

/**
 * Generates a unique certificate ID such as UQZ-HTML5-1234.
 */
export function generateCertificateID(courseId, studentId = "") {
  const cleanCourse = String(courseId || "COURSE")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 8);
  const stuSuffix = String(studentId || "").replace(/\D/g, "").slice(-4);
  const rand = stuSuffix.length === 4 ? stuSuffix : String(Math.floor(1000 + Math.random() * 9000));
  return `UQZ-${cleanCourse}-${rand}`;
}

/**
 * Builds a crisp 20% opacity SVG technical blueprint overlay for the certificate parchment.
 */
function buildBlueprintOverlaySVG(courseName) {
  const safeLabel = String(courseName || "UQZERA ENGINEERING")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .toUpperCase();

  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 800 560" preserveAspectRatio="xMidYMid slice">
      <defs>
        <pattern id="uqz-grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1e293b" stroke-width="0.8" />
          <path d="M 20 0 L 20 40 M 0 20 L 40 20" fill="none" stroke="#1e293b" stroke-width="0.35" stroke-dasharray="2 3" />
        </pattern>
      </defs>
      <rect width="800" height="560" fill="url(#uqz-grid)" />
      <circle cx="400" cy="280" r="210" fill="none" stroke="#0f172a" stroke-width="1.4" stroke-dasharray="6 4" />
      <circle cx="400" cy="280" r="165" fill="none" stroke="#9a7428" stroke-width="1.1" />
      <path d="M40 70 H190 L220 100 H580 L610 70 H760" fill="none" stroke="#1e293b" stroke-width="1.1" />
      <path d="M40 490 H190 L220 460 H580 L610 490 H760" fill="none" stroke="#1e293b" stroke-width="1.1" />
      <circle cx="220" cy="100" r="4" fill="#1e293b" />
      <circle cx="580" cy="100" r="4" fill="#1e293b" />
      <circle cx="220" cy="460" r="4" fill="#1e293b" />
      <circle cx="580" cy="460" r="4" fill="#1e293b" />
      <text x="400" y="286" text-anchor="middle" font-family="monospace" font-size="22" font-weight="700" fill="#1e293b" letter-spacing="8" opacity="0.55">${safeLabel}</text>
    </svg>
  `;
}

/**
 * Renders the certificate view into the modal DOM.
 */
export function renderCertificateView(certData, course = null, isDemo = false, studentId = "") {
  if (!certData) return;

  const formSec = $("cert-form-section");
  const dispSec = $("cert-display-section");
  const demoNotice = $("cert-demo-notice");
  const overlay = $("cert-bg-overlay");

  if (formSec) formSec.classList.add("hidden");
  if (dispSec) dispSec.classList.remove("hidden");

  const demoFlag = Boolean(isDemo || certData.isDemo);
  if (demoNotice) demoNotice.classList.toggle("hidden", !demoFlag);

  const trackTitle = course
    ? `${course.category.toUpperCase()} ENGINEERING`
    : "SOFTWARE & AI ENGINEERING";
  const courseDisplay = course
    ? `${course.name} — ${course.category} (${course.level})`
    : String(certData.courseId || "").toUpperCase();

  if (overlay) {
    overlay.style.opacity = "0.2";
    overlay.innerHTML = buildBlueprintOverlaySVG(course ? course.name : certData.courseId);
  }

  const relation = certData.gender === "Female" ? "D/O" : "S/O";
  const resolvedCertId = certData.certId || generateCertificateID(certData.courseId, studentId);

  if ($("cert-out-track-pill")) $("cert-out-track-pill").textContent = trackTitle;
  if ($("cert-out-fullname")) $("cert-out-fullname").textContent = certData.fullName || "Student";
  if ($("cert-out-relation")) $("cert-out-relation").textContent = relation;
  if ($("cert-out-fathername")) $("cert-out-fathername").textContent = certData.fatherName || "—";
  if ($("cert-out-cnic")) $("cert-out-cnic").textContent = certData.cnic || "00000-0000000-0";
  if ($("cert-out-course")) $("cert-out-course").textContent = courseDisplay;
  if ($("cert-out-date")) $("cert-out-date").textContent = certData.issuedDate || new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  if ($("cert-out-id")) $("cert-out-id").textContent = `ID: ${resolvedCertId}`;

  const rollWrap = $("cert-out-roll-wrap");
  const rollEl = $("cert-out-roll");
  if (rollWrap && rollEl) {
    if (studentId) {
      rollEl.textContent = studentId;
      rollWrap.classList.remove("hidden");
    } else {
      rollWrap.classList.add("hidden");
    }
  }
}

/**
 * Native HTML5 Canvas PNG exporter (no external html2canvas dependency).
 */
export function exportCertificatePNG(certData, course = null, studentId = "") {
  if (!certData) return;

  const canvas = document.createElement("canvas");
  canvas.width = 1400;
  canvas.height = 980;
  const ctx = canvas.getContext("2d");

  // Ivory parchment gradient
  const grad = ctx.createLinearGradient(0, 0, 1400, 980);
  grad.addColorStop(0, "#fdfcf9");
  grad.addColorStop(0.55, "#f7f3e9");
  grad.addColorStop(1, "#f0eadb");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1400, 980);

  // Subtle 20% opacity blueprint grid
  ctx.save();
  ctx.globalAlpha = 0.14;
  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 1;
  for (let x = 0; x <= 1400; x += 50) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 980);
    ctx.stroke();
  }
  for (let y = 0; y <= 980; y += 50) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1400, y);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(700, 490, 310, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Outer & Inner Borders
  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 8;
  ctx.strokeRect(24, 24, 1352, 932);

  ctx.strokeStyle = "#9a7428";
  ctx.lineWidth = 3;
  ctx.strokeRect(46, 46, 1308, 888);

  // Header
  ctx.textAlign = "center";
  ctx.fillStyle = "#475569";
  ctx.font = "bold 20px sans-serif";
  ctx.fillText("UQZERA ACADEMY OF ENGINEERING & AI", 700, 125);

  const trackTitle = course ? `${course.category.toUpperCase()} ENGINEERING` : "SOFTWARE & AI ENGINEERING";
  ctx.fillStyle = "#1e293b";
  ctx.font = "bold 18px sans-serif";
  ctx.fillText(trackTitle, 700, 175);

  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 54px Georgia, serif";
  ctx.fillText("CERTIFICATE OF COMPLETION", 700, 250);

  ctx.strokeStyle = "#9a7428";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(580, 275);
  ctx.lineTo(820, 275);
  ctx.stroke();

  ctx.fillStyle = "#334155";
  ctx.font = "600 22px Georgia, serif";
  ctx.fillText("This is to formally certify that", 700, 340);

  // Recipient Name
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 56px Georgia, serif";
  ctx.fillText(certData.fullName || "Student", 700, 425);

  ctx.strokeStyle = "#9a7428";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(380, 445);
  ctx.lineTo(1020, 445);
  ctx.stroke();

  const relation = certData.gender === "Female" ? "D/O" : "S/O";
  const rollText = studentId ? `   |   Roll No: ${studentId}` : "";
  ctx.fillStyle = "#334155";
  ctx.font = "600 22px sans-serif";
  ctx.fillText(`${relation}: ${certData.fatherName || "—"}   |   CNIC: ${certData.cnic || "00000-0000000-0"}${rollText}`, 700, 495);

  ctx.fillStyle = "#1e293b";
  ctx.font = "22px Georgia, serif";
  ctx.fillText("has fulfilled all academic requirements, practical coding assessments, three real-world production builds,", 700, 560);
  ctx.fillText("and the Final Mastery Examination in", 700, 594);

  const courseDisplay = course
    ? `${course.name} — ${course.category} (${course.level})`
    : String(certData.courseId || "").toUpperCase();
  ctx.fillStyle = "#7c5816";
  ctx.font = "bold 30px Georgia, serif";
  ctx.fillText(courseDisplay, 700, 665);

  // Footer
  ctx.fillStyle = "#0f172a";
  ctx.font = "italic bold 24px Georgia, serif";
  ctx.fillText(certData.issuedDate || "", 280, 825);
  ctx.fillText("Uqzera Academic Board", 1120, 825);

  ctx.fillStyle = "#475569";
  ctx.font = "bold 16px sans-serif";
  ctx.fillText("DATE OF ISSUE", 280, 860);
  ctx.fillText("DIRECTOR OF ENGINEERING", 1120, 860);

  // Seal
  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.arc(700, 800, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#9a7428";
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = "#1e293b";
  ctx.font = "bold 17px monospace";
  ctx.fillText(`ID: ${certData.certId || generateCertificateID(certData.courseId, studentId)}`, 700, 875);

  const link = document.createElement("a");
  link.download = `${certData.certId || "uqzera-certificate"}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

export const UQZERA_CERTS = {
  generateCertificateID,
  renderCertificateView,
  exportCertificatePNG
};

export default UQZERA_CERTS;
