const $ = (s) => document.querySelector(s)
const esc = (s) =>
	String(s ?? "").replace(
		/[&<>"]/g,
		(c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
	)
const PAGES = [
	["home", "Home", "/"],
	["projects", "Projects", "/projects/"],
	["homelab", "Homelab", "/homelab/"],
	["experience", "Experience", "/experience/"],
]
const ST = {
	running: "Running",
	"in-progress": "In progress",
	planned: "Planned",
	external: "External",
}
let D,
	io,
	sel = "oldpc"

const chips = (a) =>
	`<ul class="chips">${a.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>`

const badges = (a) =>
	`<div class="badges">${a
		.map((c) => {
			const inner = c.badge
				? `<img src="./assets/images/badges/${esc(c.badge)}" alt="${esc(c.issuer)} ${esc(c.name)} badge">`
				: `<span class="ph">${esc(c.issuer)}<br>badge here</span>`
			const body = `<div class="img">${inner}</div>${esc(c.name)}<small>${c.status === "in-progress" ? "In progress" : esc(c.issuer)}</small>`
			return c.verify
				? `<a class="bdg" href="${esc(c.verify)}" target="_blank" rel="noopener">${body}</a>`
				: `<div class="bdg">${body}</div>`
		})
		.join("")}</div>`

const plist = (a) =>
	`<ul class="plist">${a.map((p, i) => `<li><a class="prow" href="${esc(p.readme)}" target="_blank" rel="noopener" aria-label="${esc(p.title)}, README on GitHub"><span class="pn" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span><span class="pb"><span class="pt">${esc(p.title)}</span><span class="ps">${esc(p.summary)}</span><span class="ptech">${p.tech.map(esc).join(", ")}</span></span><svg class="pa" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg></a></li>`).join("")}</ul>`

const jobs = () =>
	D.jobs
		.map(
			(j) =>
				`<div class="entry"><h3>${esc(j.role)}, ${esc(j.org)}</h3><p class="tags">${esc(j.when)}</p><ul>${j.points.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>`,
		)
		.join("")

const pEntry = (p) =>
	`<div class="entry"><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p><p class="tags">${p.tech.map(esc).join(", ")}</p><a class="cta" href="${esc(p.readme)}" target="_blank" rel="noopener">View README on GitHub</a></div>`

const pcard = (p) =>
	`<a class="card" href="${esc(p.readme)}" target="_blank" rel="noopener"><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p><p class="tags">${p.tech.map(esc).join(", ")}</p><span class="cta">View README on GitHub</span></a>`

function topo(h) {
	const by = Object.fromEntries(h.nodes.map((n) => [n.id, n]))
	const lines = h.links
		.map(
			(l) =>
				`<line class="lk ${l.kind}" x1="${by[l.from].x}" y1="${by[l.from].y}" x2="${by[l.to].x}" y2="${by[l.to].y}"/>`,
		)
		.join("")
	const nodes = h.nodes
		.map((n, i) => {
			const w = n.w || 170,
				x = n.x - w / 2,
				y = n.y - 32,
				k = n.status === "in-progress" ? "progress" : n.status
			return `<g class="nd ${k}${n.id === sel ? " sel" : ""}" style="--i:${i}" tabindex="0" role="button" aria-label="${esc(n.label)}, ${ST[n.status] || ""}" data-id="${esc(n.id)}"><rect x="${x}" y="${y}" width="${w}" height="64" rx="8"/><text class="t1" x="${n.x}" y="${n.y - 3}" text-anchor="middle">${esc(n.label)}</text><text class="t2" x="${n.x}" y="${n.y + 17}" text-anchor="middle">${esc(n.sub)}</text>${n.status === "running" ? `<circle class="dot" cx="${x + w - 12}" cy="${y + 12}" r="4"/>` : ""}</g>`
		})
		.join("")
	return `<div class="topo"><svg viewBox="0 0 900 520" role="group" aria-label="Homelab network topology">${lines}${nodes}</svg></div>`
}

function detail() {
	const n = D.homelab.nodes.find((x) => x.id === sel) || D.homelab.nodes[0]

	return `<h3>${esc(n.label)}<span class="badge ${esc(n.status)}">${ST[n.status] || ""}</span></h3><p>${esc(n.detail || n.sub)}</p>${n.readme ? `<a class="cta" href="${esc(n.readme)}" target="_blank" rel="noopener">README on GitHub</a>` : ""}`
}

const V = {
	home: () => {
		const h = D.homelab,
			by = (s) =>
				h.nodes.filter((n) => n.status === s).map((n) => n.label)

		return `<div class="rv"><h1>${esc(D.name)}</h1><p class="role">${esc(D.headline)}</p><p class="mono open">${esc(D.openTo)}</p>
      <ul class="contact"><li><a href="mailto:${esc(D.email)}">${esc(D.email)}</a></li><li><a href="${esc(D.links.linkedin)}">LinkedIn</a></li><li><a href="${esc(D.links.github)}">GitHub</a></li></ul></div>
    <div class="resume"><div>
      <section class="rv"><h2>Summary</h2><p>${esc(D.summary)}</p></section>
      <section class="rv"><h2>Experience</h2>${jobs()}</section>
      <section class="rv"><h2>Education</h2>${D.education.map((e) => `<div class="entry"><h3>${esc(e.degree)}</h3><p>${esc(e.school)}</p><p class="tags">${esc(e.when)}</p></div>`).join("")}</section>
      <section class="rv"><h2>Homelab</h2><p>${esc(h.overview)}</p><a class="cta" href="/homelab/">See the full topology</a></section>
      <section class="rv"><h2>Projects</h2>${plist([...D.projects].sort((a, b) => (b.date || "").localeCompare(a.date || "")).slice(0, 3))}${D.projects.length > 3 ? `<p><a class="cta" href="/projects/">See all ${D.projects.length} projects</a></p>` : ""}</section>
    </div><aside class="side">
      <section class="rv"><h2>Certifications</h2>${badges(D.certs)}</section>
    </aside></div>
    <section class="rv skills-wrap"><h2>Skills</h2><div class="skills">${Object.entries(
		D.skills,
	)
		.map(([k, v]) => `<div><h3>${esc(k)}</h3>${chips(v)}</div>`)
		.join("")}</div></section>`
	},
	projects: () =>
		`<div class="rv"><h1>Projects</h1><p class="lede">Each project links to its write-up on GitHub.</p></div><div class="grid rv">${D.projects.map(pcard).join("")}</div>`,
	homelab: () => {
		const h = D.homelab
		return `<div class="rv"><h1>Homelab</h1><p class="lede">${esc(h.intro)}</p></div>
    <div class="rv">${topo(h)}<div class="legend"><span>Animated line: active path</span><span>Gray dashed: planned link</span><span>Dashed box: planned or in progress</span></div>
    <div class="card" id="detail">${detail()}</div></div>
    <div class="grid rv"><div><h2>What I'm practicing</h2><ul class="b">${h.principles.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div><div><h2>Next</h2><ul class="b">${h.next.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div></div>
    <p class="rv"><a class="btn" href="${esc(h.repo)}" target="_blank" rel="noopener">View the homelab repo</a></p>`
	},
	experience: () =>
		`<div class="rv"><h1>Experience</h1></div><div class="rv">${jobs()}</div><h2 class="rv">Skills</h2><div class="rv">${Object.entries(
			D.skills,
		)
			.map(([k, v]) => `<h3>${esc(k)}</h3>${chips(v)}`)
			.join("")}</div>`,
}

function render(instant) {
	const page = document.body.dataset.page

	$("#brand").textContent = D.name
	$("#nav").innerHTML = PAGES.map(
		([id, t, u]) =>
			`<a href="${u}"${
				id === page ? ' aria-current="page"' : ""
			}>${t}</a>`,
	).join("")
	$("#main").innerHTML = V[page]()

	if (page === "home") typeRole(instant)

	$("#foot").innerHTML =
		`<span>${esc(D.name)}</span><span><a href="mailto:${esc(D.email)}">Email</a><a href="${esc(D.links.linkedin)}">LinkedIn</a><a href="${esc(D.links.github)}">GitHub</a></span>`

	if (io) io.disconnect()

	io = new IntersectionObserver(
		(es) =>
			es.forEach((e) => {
				if (e.isIntersecting) {
					e.target.classList.add("in")
					io.unobserve(e.target)
				}
			}),
		{ threshold: 0.08 },
	)

	document.querySelectorAll(".rv").forEach((el, i) => {
		el.style.setProperty("--i", Math.min(i, 6))
		instant ? el.classList.add("in") : io.observe(el)
	})
}

let tt
function typeRole(instant) {
	clearInterval(tt)
	const el = $(".role")
	if (!el) return
	const full = D.headline

	el.setAttribute("aria-label", full)

	if (instant || matchMedia("(prefers-reduced-motion: reduce)").matches) {
		el.textContent = full
		return
	}

	el.textContent = ""
	el.classList.add("cur")
	let i = 0
	tt = setInterval(() => {
		el.textContent = full.slice(0, ++i)
		if (i >= full.length) {
			clearInterval(tt)
			setTimeout(() => el.classList.remove("cur"), 1800)
		}
	}, 35)
}

function pick(e) {
	const g = e.target.closest(".nd")
	if (!g || (e.type === "keydown" && !["Enter", " "].includes(e.key))) return

	e.preventDefault()
	sel = g.dataset.id
	document
		.querySelectorAll(".nd")
		.forEach((n) => n.classList.toggle("sel", n === g))

	const d = $("#detail")
	d.style.animation = "none"
	d.offsetHeight
	d.style.animation = ""
	d.innerHTML = detail()
}

addEventListener(
	"scroll",
	() => {
		const h = document.documentElement
		$("#prog").style.transform =
			`scaleX(${h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)})`
	},
	{ passive: true },
)

$("#main").addEventListener("click", pick)
$("#main").addEventListener("keydown", pick)

V["404"] = () =>
	'<div class="rv"><h1>Page not found</h1><p class="lede">That page doesn\'t exist. <a href="/">Back to the home page</a>.</p></div>'

fetch("https://jbtechtv.com/assets/data.json") //https://jbtechtv.com
	.then((r) => r.json())
	.then((d) => {
		D = d
		render()
	})
	.catch(() => {
		$("#main").innerHTML = "<p>Could not load site data.</p>"
	})
