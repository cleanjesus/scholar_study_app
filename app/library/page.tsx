export default function LibraryPage() {
  return (
    <div className="p-8 max-w-6xl mx-auto animate-fade-up">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Study Library</h1>
        <p className="text-slate-400">Upload materials or index a course website to build your knowledge base.</p>
      </div>
      {/* TODO: UploadPanel, UrlIndexer, ResourceGrid */}
      <div className="glass rounded-2xl p-12 text-center text-slate-500">
        <p className="text-lg font-medium mb-2">Library coming soon</p>
        <p className="text-sm">Add UploadPanel + ResourceGrid components here.</p>
      </div>
    </div>
  );
}
