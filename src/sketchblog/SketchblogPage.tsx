import { PostCollection } from "@src/sketchblog/PostCollection";
import { SketchblogSidebar } from "@src/sketchblog/SketchblogSidebar";
import { useParams } from "react-router";
import { SketchblogFooter } from "@src/sketchblog/SketchblogFooter";

export function SketchblogPage() {
	const params = useParams();
	// The URL is the single source of truth for the category; the sidebar
	// links change the URL, which re-renders this page with the new param.
	const category = params.category ? params.category : "drawings";

	return (
		<div className="sketchblog_page_container">
			<div className="sketchblog_page_inner_container">
				<div className="sketchblog_page_content_container">
					<PostCollection category={category} />
					<SketchblogSidebar />
				</div>
				<SketchblogFooter />
			</div>
		</div>
	);
}
