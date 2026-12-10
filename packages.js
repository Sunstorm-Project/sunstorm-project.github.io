const catalogPanel = document.querySelector("#packages");
const source = catalogPanel.querySelector("#catalog-source");
const status = catalogPanel.querySelector(".catalog-status");
const filter = catalogPanel.querySelector("#package-filter");
const table = catalogPanel.querySelector("table");
const rows = [];

const packageNames = {
  SSTbinut: "binutils",
  SSTca: "CA certificates",
  SSTgdb: "GDB",
  SSTlgcc: "GCC runtime",
  SSTlstdc: "C++ standard library",
  SSTspmbs: "SPM bootstrap CLI",
  SSTspmi: "sparchw interposer"
};

function filterPackages() {
  const query = filter.value.trim().toLowerCase();
  let count = 0;
  for (const { row, text } of rows) {
    row.hidden = !text.includes(query);
    if (!row.hidden) count++;
  }
  status.textContent = count === 1 ? "1 package" : `${count} packages`;
}

async function loadPackages() {
  if (!catalogPanel.open || rows.length || catalogPanel.dataset.loading) return;
  catalogPanel.dataset.loading = "true";
  status.textContent = "Loading packages…";

  try {
    const response = await fetch(source.href);
    if (!response.ok) throw new Error("Catalog request failed");
    const catalog = await response.json();
    const packages = new Map();

    for (const [repository, releases] of Object.entries(catalog.repositories)) {
      for (const release of releases) {
        for (const { package_code: code } of release.assets) {
          if (code && !packages.has(code)) {
            packages.set(code, { code, repository, name: packageNames[code] ?? repository });
          }
        }
      }
    }

    const entries = [...packages.values()].sort((a, b) =>
      a.name.localeCompare(b.name) || a.code.localeCompare(b.code)
    );
    for (const { code, repository, name } of entries) {
      const row = table.tBodies[0].insertRow();
      const link = document.createElement("a");
      link.href = `https://github.com/Sunstorm-Project/${encodeURIComponent(repository)}/releases`;
      link.textContent = name;
      row.insertCell().append(link);
      const codeLabel = document.createElement("code");
      codeLabel.textContent = code;
      row.insertCell().append(codeLabel);
      rows.push({ row, text: `${name} ${code}`.toLowerCase() });
    }
    filter.closest(".catalog-filter").hidden = false;
    table.hidden = false;
    filterPackages();
  } catch {
    status.textContent = "The package list could not load. Open the source catalog below.";
  } finally {
    delete catalogPanel.dataset.loading;
  }
}

filter.addEventListener("input", filterPackages);
catalogPanel.addEventListener("toggle", loadPackages);
loadPackages();
