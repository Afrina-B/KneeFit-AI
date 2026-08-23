import { useState } from "react";
import { jsPDF } from "jspdf";

type View =
  | "Overview"
  | "New Analysis"
  | "Patients"
  | "Analysis History"
  | "Implant Catalog"
  | "Reports"
  | "AI Assistant"
  | "Settings";
type LandingSection = "Features" | "How it works" | "About" | null;

type AnalysisResult = {
  measurements: Record<string, number>;
  oa_analysis: { p_value: number; mean_oa: number; mean_non_oa: number };
  implant_candidates: { size: string; distance: number }[];
  patient: { case_id: string; age: number; sex: string; oa_status: string };
  imageData?: string;
  imageName?: string;
};

const measurements = [
  ["Meniscus thickness", "4.25", "mm", "Within prototype range"],
  ["Femur width", "68.4", "mm", "+2.1% from baseline"],
  ["Femur AP dimension", "61.8", "mm", "Stable measurement"],
  ["Tibia width", "71.1", "mm", "Within prototype range"],
];
const patients = [
  ["KF-02481", "62", "Female", "Review suggested", "Today"],
  ["KF-02479", "55", "Male", "No pattern flagged", "Yesterday"],
  ["KF-02472", "69", "Female", "Review suggested", "May 18, 2026"],
  ["KF-02468", "47", "Male", "No pattern flagged", "May 16, 2026"],
];

function LoginPage({
  onBack,
  onLogin,
}: {
  onBack: () => void;
  onLogin: () => void;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const canSubmit = email.includes("@") && password.length >= 6;
  return (
    <main className="login-page">
      <div className="login-art">
        <button className="back-link" onClick={onBack}>
          ← Back to home
        </button>
        <div>
          <span className="brand-mark">K</span>
          <h1>
            Clarity for every
            <br />
            <em>clinical decision.</em>
          </h1>
          <p>
            KneeFit AI brings imaging, measurements, and explainable research
            insights together in one focused workspace.
          </p>
        </div>
        <small>DECISION-SUPPORT RESEARCH PROTOTYPE</small>
      </div>
      <section className="login-card">
        <div className="brand login-brand">
          <span className="brand-mark">K</span>
          <span>
            KneeFit <b>AI</b>
          </span>
        </div>
        <p className="eyebrow">WELCOME BACK</p>
        <h2>Sign in to your workspace</h2>
        <p className="login-muted">Use your research account to continue.</p>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (canSubmit) onLogin();
          }}
        >
          <label>
            Email address
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@clinic.org"
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 6 characters"
              minLength={6}
              required
            />
          </label>
          <div className="login-options">
            <label>
              <input type="checkbox" /> Remember me
            </label>
            <button type="button" className="forgot">
              Forgot password?
            </button>
          </div>
          <button className="primary login-submit" disabled={!canSubmit}>
            Sign in <span>→</span>
          </button>
        </form>
        <p className="login-footer">
          Demo access: use any valid email and 6+ character password.
        </p>
      </section>
    </main>
  );
}

function LandingInfo({
  section,
  onBack,
  onStart,
}: {
  section: Exclude<LandingSection, null>;
  onBack: () => void;
  onStart: () => void;
}) {
  const content = {
    Features: [
      "Everything you need for a clearer review.",
      "Explore quantitative measurements, sample OA patterns, candidate implant sizes, and explainable reports in one calm workspace.",
    ],
    "How it works": [
      "From image to insight, in three steps.",
      "Upload a supported image, add patient context, then review prototype segmentation, measurements, and candidate matches with your clinical team.",
    ],
    About: [
      "Built for thoughtful clinical research.",
      "KneeFit AI is a decision-support prototype designed to help researchers organize analysis. It does not diagnose conditions or prescribe treatment.",
    ],
  }[section];
  return (
    <main className="info-page">
      <header className="landing-nav">
        <button className="brand brand-button" onClick={onBack}>
          <span className="brand-mark">K</span>
          <span>
            KneeFit <b>AI</b>
          </span>
        </button>
        <button className="ghost-button" onClick={onBack}>
          ← Home
        </button>
      </header>
      <section className="info-hero">
        <p className="eyebrow light">KNEEFIT AI / {section.toUpperCase()}</p>
        <h1>{content[0]}</h1>
        <p>{content[1]}</p>
        <button className="landing-cta" onClick={onStart}>
          Open workspace <span>↗</span>
        </button>
      </section>
      <div className="info-points">
        <div>
          <b>01</b>
          <h3>Clear by design</h3>
          <p>Every output is labelled with its context and prototype status.</p>
        </div>
        <div>
          <b>02</b>
          <h3>Built for review</h3>
          <p>Keep measurements, notes, and candidate sizing close at hand.</p>
        </div>
        <div>
          <b>03</b>
          <h3>Human-led decisions</h3>
          <p>
            Qualified professionals remain responsible for clinical decisions.
          </p>
        </div>
      </div>
    </main>
  );
}

function StatCard({
  label,
  value,
  detail,
  tone = "purple",
}: {
  label: string;
  value: string;
  detail: string;
  tone?: string;
}) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${tone}`}>◈</div>
      <div>
        <p>{label}</p>
        <strong>{value}</strong>
        <small>{detail}</small>
      </div>
    </div>
  );
}

function KneeViewer() {
  return (
    <div className="viewer">
      <div className="scan-grid" />
      <div className="knee-shape femur" />
      <div className="knee-shape tibia" />
      <div className="meniscus" />
      <div className="scan-label">DEMO SEGMENTATION VIEW</div>
      <div className="viewer-legend">
        <span>
          <i className="dot femur-dot" />
          Femur
        </span>
        <span>
          <i className="dot tibia-dot" />
          Tibia
        </span>
        <span>
          <i className="dot meniscus-dot" />
          Medial meniscus
        </span>
      </div>
      <button className="viewer-control">↗</button>
    </div>
  );
}

function Sidebar({
  view,
  setView,
}: {
  view: View;
  setView: (view: View) => void;
}) {
  const items: [View, string][] = [
    ["Overview", "⌂"],
    ["New Analysis", "+"],
    ["Patients", "♧"],
    ["Analysis History", "◷"],
    ["Implant Catalog", "▦"],
    ["Reports", "▤"],
    ["AI Assistant", "✦"],
    ["Settings", "⚙"],
  ];
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-mark">K</span>
        <span>
          KneeFit <b>AI</b>
        </span>
      </div>
      <p className="nav-kicker">WORKSPACE</p>
      <nav>
        {items.map(([name, icon]) => (
          <button
            key={name}
            className={view === name ? "active" : ""}
            onClick={() => setView(name)}
          >
            <span>{icon}</span>
            {name}
            {name === "AI Assistant" && <em>New</em>}
          </button>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="prototype-note">
          <span>✦</span>
          <div>
            <b>Prototype mode</b>
            <small>Demo data is enabled</small>
          </div>
        </div>
        <div className="profile">
          <div className="avatar">DR</div>
          <div>
            <b>Dr. Riley Morgan</b>
            <small>Clinical researcher</small>
          </div>
          <span>•••</span>
        </div>
      </div>
    </aside>
  );
}

function Header({ view }: { view: View }) {
  return (
    <header className="topbar">
      <div>
        <p className="eyebrow">CLINICAL WORKSPACE</p>
        <h1>{view === "Overview" ? "Good morning, Riley" : view}</h1>
      </div>
      <div className="top-actions">
        <button className="icon-button">⌕</button>
        <button className="icon-button">
          ♧<i />
        </button>
        <div className="top-avatar">DR</div>
      </div>
    </header>
  );
}

function Overview({ setView }: { setView: (view: View) => void }) {
  return (
    <>
      <div className="welcome-row">
        <div>
          <p className="muted">Tuesday, May 21, 2026</p>
          <p className="welcome-copy">
            Here is your research workspace at a glance.
          </p>
        </div>
        <button className="primary" onClick={() => setView("New Analysis")}>
          ＋ New analysis
        </button>
      </div>
      <div className="stat-grid">
        <StatCard
          label="Total analyses"
          value="248"
          detail="↑ 12.8% this month"
        />
        <StatCard
          label="OA pattern flagged"
          value="83"
          detail="33.5% of analyses"
          tone="orange"
        />
        <StatCard
          label="Candidate matches"
          value="176"
          detail="↑ 8.4% this month"
          tone="blue"
        />
        <StatCard
          label="Reports generated"
          value="214"
          detail="86.2% completion"
          tone="green"
        />
      </div>
      <div className="content-grid">
        <section className="panel recent-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">LATEST REVIEW</p>
              <h2>Recent analysis</h2>
            </div>
            <button
              className="text-button"
              onClick={() => setView("Analysis History")}
            >
              View history →
            </button>
          </div>
          <div className="recent-main">
            <KneeViewer />
            <div className="patient-summary">
              <span className="status orange">Review suggested</span>
              <h3>Patient KF-02481</h3>
              <p>Analysis completed today at 08:36 AM</p>
              <div className="mini-stats">
                <span>
                  <b>62</b>Age
                </span>
                <span>
                  <b>F</b>Sex
                </span>
                <span>
                  <b>4.25</b>Meniscus mm
                </span>
              </div>
              <button className="secondary" onClick={() => setView("Reports")}>
                Open analysis →
              </button>
            </div>
          </div>
        </section>
        <section className="panel measurements-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">MEASUREMENTS</p>
              <h2>Key measurements</h2>
            </div>
            <button className="round-arrow">↗</button>
          </div>
          {measurements.slice(0, 3).map((m, index) => (
            <div className="measurement-line" key={m[0]}>
              <div className={`measurement-icon m${index}`}>⌁</div>
              <div>
                <b>{m[0]}</b>
                <small>{m[3]}</small>
              </div>
              <strong>
                {m[1]}
                <small>{m[2]}</small>
              </strong>
            </div>
          ))}
          <button
            className="measurement-link"
            onClick={() => setView("Analysis History")}
          >
            See all measurements <span>→</span>
          </button>
        </section>
      </div>
      <div className="bottom-grid">
        <section className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">EXPLORATORY SAMPLE</p>
              <h2>OA pattern overview</h2>
            </div>
            <select>
              <option>Last 6 months</option>
            </select>
          </div>
          <div className="chart">
            <div className="y-labels">
              <span>80</span>
              <span>60</span>
              <span>40</span>
              <span>20</span>
              <span>0</span>
            </div>
            <div className="bars">
              {[42, 54, 48, 68, 61, 78, 70, 86, 75, 91, 82, 96].map(
                (height, i) => (
                  <div className="bar-wrap" key={i}>
                    <div
                      className={`bar ${i > 8 ? "highlight" : ""}`}
                      style={{ height: `${height}%` }}
                    />
                    <small>
                      {
                        [
                          "Dec",
                          "",
                          "Feb",
                          "",
                          "Apr",
                          "",
                          "Jun",
                          "",
                          "Aug",
                          "",
                          "Oct",
                          "",
                        ][i]
                      }
                    </small>
                  </div>
                ),
              )}
            </div>
          </div>
          <div className="chart-foot">
            <span>
              <i className="legend-dot purple-dot" />
              Review suggested <b>83</b>
            </span>
            <span>
              <i className="legend-dot pale-dot" />
              No pattern flagged <b>165</b>
            </span>
            <small>Demo values</small>
          </div>
        </section>
        <section className="panel assistant-card">
          <div className="assistant-orb">✦</div>
          <p className="eyebrow">KNEEFIT AI ASSISTANT</p>
          <h2>Make sense of your analysis.</h2>
          <p>
            Ask about measurements, pattern analysis, or candidate implant
            sizing.
          </p>
          <button className="primary" onClick={() => setView("AI Assistant")}>
            Open assistant <span>→</span>
          </button>
          <div className="prompt-chip">“Why was Size M ranked first?”</div>
        </section>
      </div>
    </>
  );
}

function NewAnalysis({ setView }: { setView: (view: View) => void }) {
  const [image, setImage] = useState<string | null>(null);
  const [imageData, setImageData] = useState<string | undefined>();
  const [selectedFile, setSelectedFile] = useState<File | undefined>();
  const [fileName, setFileName] = useState("demo_knee_scan.png");
  const [status, setStatus] = useState("");
  const [patientId, setPatientId] = useState("KF-02481");
  const [age, setAge] = useState("62");
  const [sex, setSex] = useState("F");
  const [oaStatus, setOaStatus] = useState("Non-OA");
  const chooseImage = (file?: File) => {
    if (!file || !file.type.startsWith("image/")) return;
    setImage(URL.createObjectURL(file));
    setFileName(file.name);
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = () => setImageData(typeof reader.result === "string" ? reader.result : undefined);
    reader.readAsDataURL(file);
  };
  const runAnalysis = async () => {
    setStatus("Running analysis...");
    const formData = new FormData();
    formData.append("case_id", "case1");
    formData.append("age", age);
    formData.append("sex", sex);
    formData.append("oa_status", oaStatus);
    if (selectedFile) formData.append("image", selectedFile);
    try {
      const response = await fetch("http://127.0.0.1:8000/analyze", {
        method: "POST",
        body: formData,
      });
      if (!response.ok) throw new Error("The analysis service returned an error.");
      const result = (await response.json()) as AnalysisResult;
      localStorage.setItem("latestAnalysis", JSON.stringify({ ...result, imageData, imageName: fileName, patient: { ...result.patient, case_id: patientId } }));
      setView("Reports");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unable to run analysis.");
    }
  };
  return (
    <div className="analysis-form">
      <div className="page-intro">
        <p className="eyebrow">STEP 01 / UPLOAD</p>
        <h2>Start a new analysis</h2>
        <p>
          Upload a knee image and add patient details for this prototype review.
        </p>
      </div>
      <div className="form-grid">
        <section className="panel upload-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">KNEE IMAGE</p>
              <h2>Upload imaging</h2>
            </div>
            <span className="file-type">MRI / X-RAY</span>
          </div>
          <label
            className="upload-zone"
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              chooseImage(event.dataTransfer.files[0]);
            }}
          >
            <input
              className="file-input"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(event) => chooseImage(event.target.files?.[0])}
            />
            {image ? (
              <img
                className="image-preview"
                src={image}
                alt="Uploaded knee scan preview"
              />
            ) : (
              <div className="upload-icon">↑</div>
            )}
            <h3>{image ? "Image ready for review" : "Drop your image here"}</h3>
            <p>{image ? fileName : "or browse from your computer"}</p>
            <span className="secondary browse-button">
              {image ? "Choose another image" : "Browse files"}
            </span>
            <small>PNG, JPG or WEBP · Max 25 MB</small>
          </label>
          <div className="demo-file">
            <span>▧</span>
            <div>
              <b>{fileName}</b>
              <small>
                {image
                  ? "Uploaded image · ready for prototype analysis"
                  : "Demo asset · 2.4 MB"}
              </small>
            </div>
            {image ? (
              <button
                className="remove-file"
                onClick={() => {
                  setImage(null);
                  setImageData(undefined);
                  setSelectedFile(undefined);
                  setFileName("demo_knee_scan.png");
                }}
              >
                Remove
              </button>
            ) : (
              <span className="check">✓</span>
            )}
          </div>
        </section>
        <section className="panel patient-form">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">PATIENT DETAILS</p>
              <h2>Patient information</h2>
            </div>
          </div>
          <label>
            Patient ID
            <input value={patientId} onChange={(event) => setPatientId(event.target.value)} />
          </label>
          <div className="two-col">
            <label>
              Age
              <input type="number" min="1" max="120" value={age} onChange={(event) => setAge(event.target.value)} />
            </label>
            <label>
              Sex
              <select value={sex} onChange={(event) => setSex(event.target.value)}>
                <option value="F">Female</option>
                <option value="M">Male</option>
                <option>Other</option>
              </select>
            </label>
          </div>
          <label>
            Existing OA status
            <select value={oaStatus} onChange={(event) => setOaStatus(event.target.value)}>
              <option value="Non-OA">Not specified</option>
              <option value="OA">Known OA</option>
              <option value="Non-OA">No known OA</option>
            </select>
          </label>
          <label>
            Research notes{" "}
            <textarea placeholder="Optional context for clinical review" />
          </label>
          <button className="primary full" onClick={runAnalysis} disabled={status === "Running analysis..."}>
            {status || "Start prototype analysis"} <span>→</span>
          </button>
        </section>
      </div>
    </div>
  );
}

function GenericPage({
  view,
  setView,
}: {
  view: View;
  setView: (view: View) => void;
}) {
  const latestAnalysis = view === "Reports" || view === "AI Assistant"
    ? (JSON.parse(localStorage.getItem("latestAnalysis") || "null") as AnalysisResult | null)
    : null;
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<{ role: "user" | "ai"; text: string }[]>([
    { role: "ai", text: "Ask me about the patient report, measurements, OA result, or implant recommendation." },
  ]);
  const downloadReport = () => {
    if (!latestAnalysis) return;
    const pdf = new jsPDF();
    const primary = latestAnalysis.implant_candidates[0];
    const pageWidth = pdf.internal.pageSize.getWidth();
    const navy = [28, 54, 79] as const;
    const blue = [54, 113, 157] as const;
    const beige = [247, 241, 229] as const;
    const ink = [38, 48, 65] as const;
    const muted = [105, 116, 130] as const;
    pdf.setFillColor(...beige);
    pdf.rect(0, 0, pageWidth, 297, "F");
    pdf.setFillColor(...navy);
    pdf.rect(0, 0, pageWidth, 47, "F");
    pdf.setTextColor(255, 255, 255);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(22);
    pdf.text("KneeFit AI", 18, 20);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.text("ANALYSIS REPORT  /  HACKATHON PROTOTYPE", 18, 29);
    pdf.setFontSize(10);
    pdf.text(`CASE ${latestAnalysis.patient.case_id}`, pageWidth - 18, 20, { align: "right" });
    pdf.text("Exploratory decision support", pageWidth - 18, 29, { align: "right" });
    pdf.setTextColor(...ink);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(15);
    pdf.text("Patient snapshot", 18, 62);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.text(`Age ${latestAnalysis.patient.age}   |   Sex ${latestAnalysis.patient.sex}   |   OA status ${latestAnalysis.patient.oa_status}`, 18, 70);
    let y = 80;
    if (latestAnalysis.imageData) {
      try {
        const imageType = latestAnalysis.imageData.startsWith("data:image/png") ? "PNG" : "JPEG";
        pdf.setFillColor(255, 255, 255);
        pdf.roundedRect(18, y, 74, 56, 3, 3, "F");
        pdf.addImage(latestAnalysis.imageData, imageType, 20, y + 2, 70, 52);
        pdf.setTextColor(...muted);
        pdf.setFontSize(9);
        pdf.text(`Source image: ${latestAnalysis.imageName || "uploaded image"}`, 101, y + 12);
        pdf.text("Segmentation-derived measurements", 101, y + 20);
        y += 70;
      } catch {
        pdf.setTextColor(...muted);
        pdf.setFontSize(9);
        pdf.text("Source image could not be embedded.", 18, y);
        y += 14;
      }
    }
    pdf.setTextColor(...ink);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(13);
    pdf.text("Measured dimensions", 18, y);
    y += 9;
    const measurementEntries = Object.entries(latestAnalysis.measurements);
    measurementEntries.forEach(([label, value], index) => {
      const x = 18 + (index % 2) * 88;
      const cardY = y + Math.floor(index / 2) * 25;
      pdf.setFillColor(255, 255, 255);
      pdf.roundedRect(x, cardY, 80, 19, 2, 2, "F");
      pdf.setFillColor(...blue);
      pdf.roundedRect(x, cardY, 3, 19, 1, 1, "F");
      pdf.setTextColor(...ink);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(12);
      pdf.text(`${value.toFixed(2)} mm`, x + 8, cardY + 9);
      pdf.setTextColor(...muted);
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(8);
      pdf.text(label.replaceAll("_", " "), x + 8, cardY + 15);
    });
    y += Math.ceil(measurementEntries.length / 2) * 25 + 8;
    pdf.setFillColor(...navy);
    pdf.roundedRect(18, y, pageWidth - 36, 36, 3, 3, "F");
    pdf.setTextColor(255, 255, 255);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.text("SUGGESTED CATALOG MATCH", 26, y + 10);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(19);
    pdf.text(`Size ${primary?.size || "Unavailable"}`, 26, y + 25);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.text(primary ? `Dimensional distance ${primary.distance.toFixed(2)}` : "No catalog match available", pageWidth - 26, y + 20, { align: "right" });
    y += 47;
    pdf.setTextColor(...ink);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(12);
    pdf.text("Other ranked candidates", 18, y);
    y += 8;
    pdf.setFontSize(10);
    latestAnalysis.implant_candidates.slice(1).forEach((candidate) => {
      pdf.setTextColor(...muted);
      pdf.text(`Size ${candidate.size}`, 25, y);
      pdf.text(`Distance ${candidate.distance.toFixed(2)}`, pageWidth - 25, y, { align: "right" });
      y += 7;
    });
    y += 8;
    pdf.setFillColor(255, 255, 255);
    pdf.roundedRect(18, y, pageWidth - 36, 25, 3, 3, "F");
    pdf.setTextColor(...blue);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(10);
    pdf.text("REFERENCE CONTEXT", 25, y + 9);
    pdf.setTextColor(...muted);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.text("Age- and sex-specific normative targets are not configured in this hackathon prototype.", 25, y + 17);
    pdf.save(`${latestAnalysis.patient.case_id}-analysis-report.pdf`);
  };
  const suggestedQuestions = [
    "What implant size is recommended?",
    "Explain the patient report",
    "What do these measurements mean?",
    "What does the OA result mean?",
  ];
  const answerQuestion = (prompt: string) => {
    const normalized = prompt.toLowerCase();
    let answer = "I can explain the patient report, measurements, OA result, and implant ranking. Try one of the suggested questions.";
    if (!latestAnalysis) {
      answer = "Run an analysis first, then I can answer questions about its patient report and implant results.";
    } else if (normalized.includes("implant") || normalized.includes("size")) {
      const match = latestAnalysis.implant_candidates[0];
      answer = match ? `The closest catalog match is Size ${match.size}, with a dimensional distance of ${match.distance.toFixed(2)}. The other ranked options are ${latestAnalysis.implant_candidates.slice(1).map((candidate) => `Size ${candidate.size}`).join(" and ")}.` : "No implant candidates were returned.";
    } else if (normalized.includes("patient") || normalized.includes("report")) {
      answer = `This report is for ${latestAnalysis.patient.case_id}: age ${latestAnalysis.patient.age}, sex ${latestAnalysis.patient.sex}, and OA status ${latestAnalysis.patient.oa_status}. It includes five segmentation-derived measurements and implant rankings.`;
    } else if (normalized.includes("measurement") || normalized.includes("femur") || normalized.includes("tibia") || normalized.includes("meniscus")) {
      answer = Object.entries(latestAnalysis.measurements).map(([label, value]) => `${label.replaceAll("_", " ")}: ${value.toFixed(2)} mm`).join("; ") + ". These values come from the prototype segmentation masks.";
    } else if (normalized.includes("oa") || normalized.includes("osteoarthritis")) {
      answer = `The demo OA comparison returned a p-value of ${latestAnalysis.oa_analysis.p_value.toFixed(3)}. This is an exploratory result from the small demo dataset, not a diagnosis.`;
    }
    setMessages((current) => [...current, { role: "user", text: prompt }, { role: "ai", text: answer }]);
    setQuestion("");
  };
  if (view === "AI Assistant")
    return (
      <div className="chat-layout">
        <div className="page-intro">
          <p className="eyebrow">CONTEXTUAL SUPPORT</p>
          <h2>KneeFit AI Assistant</h2>
          <p>Ask questions about the generated prototype analysis.</p>
        </div>
        <section className="panel chat-panel">
          <div className="chat-head">
            <div className="assistant-orb small">✦</div>
            <div>
              <b>Analysis assistant</b>
              <small>Report-aware prototype assistant</small>
            </div>
            <span className="online">● Online</span>
          </div>
          {latestAnalysis && <div className="assistant-summary"><b>{latestAnalysis.patient.case_id}</b><span>Recommended implant: <strong>Size {latestAnalysis.implant_candidates[0]?.size || "Unavailable"}</strong></span><span>{latestAnalysis.patient.age} years · {latestAnalysis.patient.sex} · {latestAnalysis.patient.oa_status}</span></div>}
          <div className="suggested-questions">{suggestedQuestions.map((prompt) => <button key={prompt} className="prompt-chip" onClick={() => answerQuestion(prompt)}>{prompt}</button>)}</div>
          <div className="messages">{messages.map((message, index) => <div key={`${message.role}-${index}`} className={`message ${message.role}`}>{message.text}</div>)}</div>
          <div className="chat-input">
            <input value={question} onChange={(event) => setQuestion(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && question.trim()) answerQuestion(question.trim()); }} placeholder="Ask about this report..." />
            <button className="primary" onClick={() => question.trim() && answerQuestion(question.trim())}>Send ↗</button>
          </div>
        </section>
      </div>
    );
  if (view === "New Analysis") return <NewAnalysis setView={setView} />;
  return (
    <div className="generic-page">
      <div className="page-intro">
        <p className="eyebrow">DEMO DATASET / CLINICAL REVIEW</p>
        <h2>{view}</h2>
        <p>
          This workspace is populated with clearly labelled sample data for the
          KneeFit AI prototype.
        </p>
      </div>
      <section className="panel table-panel">
        <div className="table-tools">
          <input placeholder="⌕  Search records" />
          <button className="secondary">Filter ▾</button>
          <button className="primary" onClick={() => setView("New Analysis")}>
            ＋ New analysis
          </button>
        </div>
        {view === "Reports" && latestAnalysis ? (
          <div className="report-results">
            <div className="report-toolbar"><span>REPORT READY</span><button className="primary" onClick={downloadReport}>Download PDF ↓</button></div>
            <h3>Analysis complete for {latestAnalysis.patient.case_id}</h3>
            <p>Prototype measurements returned by the analysis service.</p>
            <div className="report-measurements">
              {Object.entries(latestAnalysis.measurements).map(([label, value]) => (
                <span key={label}><b>{value.toFixed(2)} mm</b><small>{label.replaceAll("_", " ")}</small></span>
              ))}
            </div>
            <div className="report-candidates">
              <b>Top implant candidates</b>
              {latestAnalysis.implant_candidates.map((candidate) => (
                <span key={candidate.size}>Size {candidate.size}<small>Distance {candidate.distance.toFixed(2)}</small></span>
              ))}
            </div>
            <div className="report-reference"><b>Age and sex reference</b><p>Validated reference measurements for age {latestAnalysis.patient.age} and sex {latestAnalysis.patient.sex} are not configured in this prototype. These results must be reviewed by a qualified clinician.</p></div>
          </div>
        ) : view === "Patients" ? (
          <table>
            <thead>
              <tr>
                <th>Patient ID</th>
                <th>Age</th>
                <th>Sex</th>
                <th>OA status</th>
                <th>Last analysis</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {patients.map((p) => (
                <tr key={p[0]}>
                  {p.map((cell, i) => (
                    <td key={cell}>
                      {i === 3 ? (
                        <span
                          className={`status ${cell.startsWith("Review") ? "orange" : "green"}`}
                        >
                          {cell}
                        </span>
                      ) : (
                        cell
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="empty-state">
            <div>✦</div>
            <h3>
              {view === "Reports"
                ? "Analysis report workspace"
                : "Prototype catalogue ready"}
            </h3>
            <p>
              Open the latest analysis to explore measurements, OA pattern
              analysis, implant candidates, and report sections.
            </p>
            <button className="primary" onClick={() => setView("Reports")}>
              Open latest analysis →
            </button>
          </div>
        )}
      </section>
      <p className="disclaimer">
        Decision-support prototype. Demo values are not clinical measurements
        and must not be used for diagnosis or treatment.
      </p>
    </div>
  );
}

function App() {
  const [started, setStarted] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [landingSection, setLandingSection] = useState<LandingSection>(null);
  const [view, setView] = useState<View>("Overview");
  if (loginOpen)
    return (
      <LoginPage
        onBack={() => setLoginOpen(false)}
        onLogin={() => {
          setLoginOpen(false);
          setStarted(true);
        }}
      />
    );
  if (landingSection)
    return (
      <LandingInfo
        section={landingSection}
        onBack={() => setLandingSection(null)}
        onStart={() => setStarted(true)}
      />
    );
  if (!started)
    return (
      <main className="landing">
        <header className="landing-nav">
          <button className="brand brand-button">
            <span className="brand-mark">K</span>
            <span>
              KneeFit <b>AI</b>
            </span>
          </button>
          <nav>
            <button onClick={() => setLandingSection("Features")}>
              Features
            </button>
            <button onClick={() => setLandingSection("How it works")}>
              How it works
            </button>
            <button onClick={() => setLandingSection("About")}>About</button>
          </nav>
          <div className="landing-actions">
            <button className="login-link" onClick={() => setLoginOpen(true)}>
              Sign in
            </button>
            <button className="landing-cta" onClick={() => setStarted(true)}>
              Open workspace <span>↗</span>
            </button>
          </div>
        </header>
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow light">AI-ASSISTED ORTHOPAEDIC RESEARCH</p>
            <h1>
              Precision for
              <br />
              <em>better outcomes.</em>
            </h1>
            <p>
              KneeFit AI helps clinicians explore knee osteoarthritis patterns
              and patient-specific implant candidates through clear, explainable
              analysis.
            </p>
            <div className="hero-actions">
              <button className="landing-cta" onClick={() => setStarted(true)}>
                Start analysis <span>→</span>
              </button>
              <button
                className="ghost-button"
                onClick={() => setLandingSection("How it works")}
              >
                How it works <span>▷</span>
              </button>
            </div>
            <div className="trust-row">
              <span>
                <b>248</b> prototype analyses
              </span>
              <span>
                <b>6</b> measurable outputs
              </span>
            </div>
          </div>
          <div className="hero-visual">
            <KneeViewer />
            <div className="float-card float-one">
              <small>MENISCUS THICKNESS</small>
              <b>
                4.25 <i>mm</i>
              </b>
              <span>↗ 2.4%</span>
            </div>
            <div className="float-card float-two">
              <small>FEMUR WIDTH</small>
              <b>
                68.4 <i>mm</i>
              </b>
              <div className="tiny-line" />
            </div>
            <div className="visual-caption">
              <span className="pulse" />
              Segmentation engine <b>ready</b>
            </div>
          </div>
        </section>
        <section className="landing-features">
          <p className="eyebrow">ONE WORKSPACE, CLEARER REVIEW</p>
          <div className="feature-row">
            <div>
              <span>01</span>
              <h3>Accurate measurements</h3>
              <p>
                Quantitative outputs derived from prototype segmentation masks.
              </p>
            </div>
            <div>
              <span>02</span>
              <h3>OA pattern analysis</h3>
              <p>
                Explore sample groups with transparent, contextual statistics.
              </p>
            </div>
            <div>
              <span>03</span>
              <h3>Implant matching</h3>
              <p>Compare candidate sizes against measured dimensions.</p>
            </div>
            <div>
              <span>04</span>
              <h3>Explainable reports</h3>
              <p>Bring the analysis together for clinical review.</p>
            </div>
          </div>
        </section>
      </main>
    );
  return (
    <div className="app-shell">
      <Sidebar view={view} setView={setView} />
      <main className="main">
        <Header view={view} />
        {view === "Overview" ? (
          <Overview setView={setView} />
        ) : (
          <GenericPage view={view} setView={setView} />
        )}
      </main>
    </div>
  );
}

export default App;
