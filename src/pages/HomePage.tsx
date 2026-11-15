import { Suspense } from "react";
import { ProjectGridItem } from "@src/components/ProjectGrid/ProjectGridItem";
import { LeftSidebar } from "@src/components/LeftSidebar";
import { Footer } from "@src/components/Footer/Footer";
import homepageProjects from "@src/content/homepageProjects.json";
/*
const Footer = lazy(() =>
	import("@src/components/Footer/Footer").then((module) => ({
		default: module.Footer || module.default
	}))
);
*/

export function HomePage() {
	return (
		<>
			<link rel="canonical" href="https://maxnelsonwebsite.com" />
			<div className="page_container">
				<div className="inner_page_container" style={{ display: "flex" }}>
					<div className="sidebar">
						<LeftSidebar />
					</div>
					<main className="main_section">
						<div className="project_grid_container">
							{/* Tiles (and their sitemap entries) come from homepageProjects.json.
							    "timeline" is hidden; its data is preserved in projectGridData.json.
							    Add it back to the list to restore it. */}
							{homepageProjects.map((name) => (
								<ProjectGridItem key={name} name={name} />
							))}
						</div>
					</main>
				</div>
				<Suspense fallback={null}>
					<Footer />
				</Suspense>
			</div>
		</>
	);
}
