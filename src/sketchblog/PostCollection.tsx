import { SketchblogPost } from "@src/sketchblog/SketchblogPost";
import { usePostCategory } from "@src/sketchblog/GetPostCategory";

interface PostData {
	id: string;
	date: { seconds: number };
	[key: string]: unknown;
}

export function PostCollection(props) {
	const postCollectionQueryResult = usePostCategory(props.category);

	const collectionDataObject: PostData[] =
		postCollectionQueryResult.status === "success"
			? postCollectionQueryResult.data.docs
					.map((doc) => {
						const docData = doc.data();
						docData.id = doc.id;
						return docData as PostData;
					})
					.reverse()
					.sort((a, b) => {
						const dateA = new Date(a.date.seconds);
						const dateB = new Date(b.date.seconds);
						return dateB.getTime() - dateA.getTime();
					})
			: [];

	return (
		<>
			<div className="sketchblog_post_list_container">
				{collectionDataObject.map((postData) => {
					return <SketchblogPost key={postData.id} postData={postData} />;
				})}
			</div>
		</>
	);
}
