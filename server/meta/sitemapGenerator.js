import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs } from "firebase/firestore/lite";
import { firebaseConfig } from "#root/src/utility_functions/config/firebaseWebConfig.js";
import homepageProjects from "#root/src/content/homepageProjects.json" with { type: "json" };

const HOSTNAME = "https://maxnelsonwebsite.com";
const CACHE_TTL_MS = 60 * 60 * 1000;
const FIRESTORE_TIMEOUT_MS = 5000;

const STATIC_PATHS = ["/", "/about", "/resume", "/contact"];

// Keep in sync with the categories linked from src/sketchblog/SketchblogSidebar.tsx.
// Posts in any other category (e.g. "hidden") are left out of the sitemap.
const SKETCHBLOG_CATEGORIES = [
	"css",
	"design",
	"schoolwork",
	"drawings",
	"digital_art",
	"mixed_media",
	"comics"
];

let firestore;
let cache = { xml: "", expiresAt: 0 };

const XML_ENTITIES = {
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	'"': "&quot;",
	"'": "&apos;"
};
const escapeXml = (value) =>
	value.replace(/[&<>"']/g, (char) => XML_ENTITIES[char]);

const toDateString = (date) => date.toISOString().slice(0, 10);

const withTimeout = (promise, ms) =>
	Promise.race([
		promise,
		new Promise((_, reject) =>
			setTimeout(() => reject(new Error(`timed out after ${ms}ms`)), ms).unref()
		)
	]);

const fetchSketchblogEntries = async () => {
	firestore ??= getFirestore(initializeApp(firebaseConfig, "sitemap"));
	const snapshot = await withTimeout(
		getDocs(collection(firestore, "sketchblog")),
		FIRESTORE_TIMEOUT_MS
	);
	const posts = snapshot.docs
		.map((doc) => ({
			id: doc.id,
			category: doc.data().category,
			date: doc.data().date?.toDate()
		}))
		.filter((post) => SKETCHBLOG_CATEGORIES.includes(post.category))
		.sort((a, b) => (b.date ?? 0) - (a.date ?? 0));

	const categoryEntries = SKETCHBLOG_CATEGORIES.flatMap((category) => {
		const newest = posts.find((post) => post.category === category);
		if (!newest) return [];
		return [
			{
				path: `/sketchblog/${category}`,
				lastmod: newest.date && toDateString(newest.date)
			}
		];
	});
	const postEntries = posts.map((post) => ({
		path: `/sketchblog/${post.category}/${encodeURIComponent(post.id)}`,
		lastmod: post.date && toDateString(post.date)
	}));
	return [...categoryEntries, ...postEntries];
};

const buildXml = (entries) => {
	const urls = entries
		.map(({ path, lastmod }) =>
			[
				"\t<url>",
				`\t\t<loc>${escapeXml(HOSTNAME + path)}</loc>`,
				lastmod && `\t\t<lastmod>${lastmod}</lastmod>`,
				"\t</url>"
			]
				.filter(Boolean)
				.join("\n")
		)
		.join("\n");
	return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;
};

export const sitemapGenerator = async (req, res) => {
	if (Date.now() >= cache.expiresAt) {
		let sketchblogEntries = [];
		let complete = true;
		try {
			sketchblogEntries = await fetchSketchblogEntries();
		} catch (error) {
			// Still serve the static pages; retry Firestore on the next request.
			complete = false;
			console.error("sitemap: could not load sketchblog posts:", error);
		}
		cache = {
			xml: buildXml([
				...STATIC_PATHS.map((path) => ({ path })),
				...homepageProjects.map((name) => ({
					path: `/project/${encodeURIComponent(name)}`
				})),
				...sketchblogEntries
			]),
			expiresAt: complete ? Date.now() + CACHE_TTL_MS : 0
		};
	}
	res.set("Cache-Control", "public, max-age=3600");
	res.type("application/xml").send(cache.xml);
};
