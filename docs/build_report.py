"""Builds the submission document. Run from anywhere:  python docs/build_report.py
Missing screenshots become a marked box, so add them to docs/screenshots and run again."""
import shutil, subprocess
from pathlib import Path
from docx import Document
from docx.enum.text import WD_COLOR_INDEX, WD_ALIGN_PARAGRAPH
from docx.opc.constants import RELATIONSHIP_TYPE
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor

DOCS = Path(__file__).resolve().parent
SHOTS = DOCS / "screenshots"
NAME = "023_Syed_Mohsin_Raza_Final"
APP = "https://khaata-ledger.vercel.app"
API = "https://khaata-api-five.vercel.app/api/expenses"
REPO = "https://github.com/SyedMohsinRaza1355/Web-Tech-Final-Lab"

doc = Document()
for s in doc.sections:
    s.left_margin = s.right_margin = s.top_margin = s.bottom_margin = Inches(0.8)
doc.styles["Normal"].font.name = "Calibri"
doc.styles["Normal"].font.size = Pt(11)
for n in ("Heading 1", "Heading 2", "Title"):
    doc.styles[n].font.color.rgb = RGBColor(0x0E, 0x4F, 0x49)
missing = []

def link(p, url):
    rid = p.part.relate_to(url, RELATIONSHIP_TYPE.HYPERLINK, is_external=True)
    h = OxmlElement("w:hyperlink"); h.set(qn("r:id"), rid)
    r = OxmlElement("w:r"); pr = OxmlElement("w:rPr")
    for tag, val in (("w:color", "0563C1"), ("w:u", "single")):
        e = OxmlElement(tag); e.set(qn("w:val"), val); pr.append(e)
    t = OxmlElement("w:t"); t.text = url
    r.append(pr); r.append(t); h.append(r); p._p.append(h)

def todo(text):
    r = doc.add_paragraph().add_run(text)
    r.font.highlight_color = WD_COLOR_INDEX.YELLOW

def table(rows, widths=None):
    t = doc.add_table(rows=len(rows), cols=len(rows[0])); t.style = "Light Grid Accent 1"
    for i, row in enumerate(rows):
        for j, value in enumerate(row):
            c = t.cell(i, j); c.text = value
            for r in c.paragraphs[0].runs: r.font.size = Pt(9.5)
            if widths: c.width = Inches(widths[j])
    doc.add_paragraph()

def shot(name, caption, width=6.4):
    path = SHOTS / f"{name}.png"
    if not path.exists():
        missing.append(path.name)
        return todo(f"[ Add screenshot: docs/screenshots/{path.name} - {caption} ]")
    doc.add_paragraph().add_run().add_picture(str(path), width=Inches(width))
    p = doc.add_paragraph(); r = p.add_run(caption); r.italic = True; r.font.size = Pt(9)

H1 = lambda t: doc.add_heading(t, 1)
H2 = lambda t: doc.add_heading(t, 2)
P = doc.add_paragraph
B = lambda t: doc.add_paragraph(t, style="List Bullet")

# ---- cover
doc.add_heading("Mera Wallet: Personal Expense Tracker", 0).alignment = WD_ALIGN_PARAGRAPH.CENTER
P("Web Technologies Lab, Final Term Fall 2026").alignment = WD_ALIGN_PARAGRAPH.CENTER
table([["Name", "Syed Mohsin Raza"], ["Roll No", "023"], ["Section", "1st Semester, Fall 2026"],
       ["Chosen option", "C: Personal Expense Tracker"],
       ["Tech stack", "React (Vite), Node.js + Express, Supabase (PostgreSQL), Vercel"]], [1.8, 4.5])
for label, url in (("Live App URL: ", APP), ("Live API URL: ", API), ("GitHub repository: ", REPO)):
    p = P(); p.add_run(label).bold = True; link(p, url)
doc.add_page_break()

H1("1. Overview")
P("Mera Wallet records a person's income and expenses. Each entry has a title, amount, category "
  "(Food, Travel, Bills, Other), date and type (Income or Expense). Entries can be added, edited, "
  "deleted (with Undo), searched and filtered by category, type, date and amount. Summary cards show total income, total expense and "
  "the balance, for a month or for all time. Data is stored in a cloud PostgreSQL database.")
P("Why this stack:")
B("React with Vite: small fast builds, and the UI splits cleanly into components.")
B("Node.js + Express: one language across frontend and backend, and a small separate REST API.")
B("Supabase: a real PostgreSQL database, so the rules (positive amount, valid category) are also enforced by the table itself.")
B("Vercel: hosts both apps, serves the frontend from a CDN and scales the API automatically. The API runs in Dublin (dub1), next to the database, to keep queries fast.")

H1("2. Project structure")
P("backend/src: app.js (entry), server.js (security headers, CORS, rate limit, errors), routes.js (endpoints), validate.js (rules), store.js (database). "
  "frontend/src: App.jsx (state), api.js (calls the backend) and components/.")
shot("21-vscode-backend", "Backend folder in VS Code", 3.0)
shot("22-vscode-frontend", "Frontend folder in VS Code", 3.0)

H1("3. Database")
table([["Field", "Type", "Rule"], ["id", "uuid", "primary key, generated"], ["title", "text", "1 to 100 characters"],
       ["amount", "numeric(12,2)", "greater than 0"], ["category", "text", "Food, Travel, Bills or Other"],
       ["date", "date", "required"], ["type", "text", "Income or Expense"], ["created_at", "timestamptz", "set automatically"]], [1.3, 1.6, 3.4])
P("Row Level Security is enabled with no public policy, so only the backend (using the secret key kept in environment variables) can read or write.")
shot("40-supabase-table", "Supabase Table Editor: expenses table with sample data")

H1("4. API documentation")
BODY = '{title, amount, category, date, type}'
table([["Method", "URL", "Request body", "Success", "Errors"],
       ["GET", "/api/expenses", "none", "200", "500"],
       ["GET", "/api/expenses/:id", "none", "200", "404, 500"],
       ["POST", "/api/expenses", BODY, "201", "400, 500"],
       ["PUT", "/api/expenses/:id", BODY, "200", "400, 404, 500"],
       ["PATCH", "/api/expenses/:id", "any of those fields", "200", "400, 404, 500"],
       ["DELETE", "/api/expenses/:id", "none", "200", "404, 500"]], [0.8, 1.8, 2.0, 0.7, 1.0])
P('POST may include an id (UUID). Sending the same id again returns 200 and keeps one entry, so a retry cannot create a duplicate.')
P('All responses are JSON, for example { "message": "Expense not found" }. Bad JSON returns 400, a body over 10 KB returns 413, and more than 300 requests a minute returns 429.')
for name, cap in [("30-api-get-all", "GET all, 200 OK"), ("31-api-post-201", "POST create, 201 Created"), ("32-api-get-one", "GET one, 200 OK"),
                  ("33-api-put", "PUT update, 200 OK"), ("34-api-patch", "PATCH update, 200 OK"), ("35-api-delete", "DELETE, 200 OK"),
                  ("36-api-400", "POST with invalid data, 400 Bad Request"), ("37-api-404", "GET a deleted record, 404 Not Found")]:
    shot(name, "Postman: " + cap, 4.8)

H1("5. Features")
for title, name, text, width in [
    ("List", "01-list", "Shows every entry, grouped by date, newest first. App.jsx loads them with GET /api/expenses and ExpenseList / ExpenseItem draw them.", 6.0),
    ("Add", "02-add", "ExpenseForm collects the five fields and sends POST /api/expenses. The amount accepts sums such as 450+120. The new entry and totals appear without a reload, with a Saved message and Undo.", 6.0),
    ("Validation", "03-validation", "Empty or invalid fields get a message under the field before anything is sent (ExpenseForm, validate.js). The backend checks the same rules again and returns 400.", 6.0),
    ("Edit", "04-edit", "Edit opens the same ExpenseForm in a dialog, so a half-typed new entry is not lost. Save changes sends PUT /api/expenses/:id.", 6.0),
    ("Delete", "05-delete", "Delete opens ConfirmDialog first. Confirming sends DELETE /api/expenses/:id. Undo stores the entry again under the same id.", 6.0),
    ("Search and filter", "06-filter", "FilterBar filters by category, type, date range, amount range and title in the browser, over the data from GET /api/expenses. Active filters show as removable chips.", 6.0),
    ("Special feature: summary cards", "07-summary-cards", "SummaryCards shows Total Income, Total Expense and Balance, calculated in whole paisa (summary.js) so there are no rounding errors.", 6.4),
    ("Loading state", "08-loading", "Grey blocks show in place of the entries while GET /api/expenses is in progress (App.jsx).", 6.0),
    ("Error state", "09-error", "If the API cannot be reached, a clear message and a Try again button appear (api.js, App.jsx).", 6.0),
    ("Responsive layout", "10-mobile", "The same page on a 375 px phone screen, with no sideways scrolling and the first entry on the first screen.", 1.8),
    ("Phone add sheet", "16-mobile-add", "On a phone, the Add entry button opens the form in a sheet (Modal.jsx).", 1.8),
    ("Month view", "13-period", "PeriodBar switches between months and all time. Income and expense follow it; the balance stays all-time.", 6.0),
    ("Dark theme", "14-dark", "Light, dark or the device setting, remembered on the browser (theme.js).", 6.0),
    ("Export", "15-export", "All entries download as CSV or JSON from the foot of the list (ledger.js).", 6.0)]:
    H2(title); P(text); shot(name, title, width)

H1("6. Deployment")
P("Frontend and backend are two separate Vercel projects. Backend variables: SUPABASE_URL, SUPABASE_SECRET_KEY, CORS_ORIGIN. Frontend variable: VITE_API_URL. Secrets are not in GitHub.")
shot("41-vercel-deploy", "Vercel: successful production deployment")
shot("42-vercel-env", "Vercel: environment variables (values hidden)")
shot("12-live-url-bar", "Live app in the browser with the URL bar", 5.8)

H1("7. Git")
P("Each feature was built on its own branch, committed, merged into main and pushed.")
shot("23-git-log", "git log --oneline (taken after the first round of features)", 6.2)
P("Full git log --oneline at the time this document was built:")
log = subprocess.run(["git", "-C", str(DOCS.parent), "log", "--oneline"], capture_output=True, text=True, encoding="utf-8", check=True).stdout
P().add_run(log).font.size = Pt(8)
shot("20-github", "GitHub repository page", 6.0)

H1("8. AI usage")
P("Tool used: Claude Code (Anthropic, Claude Sonnet 5.6). It wrote the code, tests, database script and this document from my instructions, and ran the deployment.")
P("Example prompts (excerpts from my main prompt):")
for q in ['"go through the document thorougly and choose personal expense managment system to build"',
          '"approch the UX UI as a elite Graphics designer ... keep things orignal"',
          '"do the best the cleanest work possible for the backend make sure there are no loop holes"']:
    B(q)
B('"I will give you a SRS for features and UI ... improve the webapp according to that SRS"')
P("What I decided or did myself: chose the app, signed in to Supabase, approved the database changes, took the dashboard screenshots, "
  "and supplied the improvement requirements (SRS.md in the repository). Claude Code wrote the code for them; CHANGELOG.md records what was built and what was not.")

H1("9. Challenges and how they were solved")
table([["Problem", "Solution"],
       ["The publishable Supabase key cannot create tables and must not be able to write data.", "Used the CLI login to create the table, enabled Row Level Security, and gave only the backend the secret key."],
       ["Supabase returns at most 1000 rows per request, which would make totals wrong.", "The backend reads in pages until every row is loaded."],
       ["A rounding tolerance could reject valid very large amounts.", "Replaced it with an exact two-decimal comparison and added a test."],
       ["Saving slowly could close a different entry's edit form.", "Only close the form if it still belongs to the saved entry."],
       ["Postman sent requests to localhost:3000 because of an old environment variable.", "Used the full live URL in the collection."],
       ["The total expense wrapped onto two lines at medium screen widths.", "Smaller responsive font and a non-breaking space after Rs."],
       ["A retry after a timeout could save the same entry twice.", "The form sends one id per entry, and the API treats a repeat as the same entry."],
       ["The add form and the edit dialog shared field ids, so labels pointed at the wrong box.", "Each form now prefixes its ids (React useId). A browser test found it."],
       ["On a phone the first entry started below the screen.", "Moved adding into a sheet and tightened the cards and filters."]], [3.1, 3.2])
P("Known limits: there is no login, so anyone with the link can edit the data. The rate limit is counted per server instance.")

H1("10. How to run")
P("Needs Node.js 22 or newer. Run database/schema.sql (and seed.sql) in the Supabase SQL editor, then in two terminals:")
for c in ["cd backend\nnpm install\ncopy .env.example .env      (fill in the Supabase URL and secret key)\nnpm run dev",
          "cd frontend\nnpm install\ncopy .env.example .env\nnpm run dev"]:
    P().add_run(c).font.name = "Consolas"
P("Open http://localhost:5173. Run npm test in backend or frontend for the tests.")

out = DOCS / f"{NAME}.docx"
doc.save(out)
soffice = shutil.which("soffice") or r"C:\Program Files\LibreOffice\program\soffice.exe"
subprocess.run([soffice, "--headless", "--convert-to", "pdf", "--outdir", str(DOCS), str(out)], check=True, capture_output=True)
print("built", out.with_suffix(".pdf").name, "| missing screenshots:", missing or "none")
