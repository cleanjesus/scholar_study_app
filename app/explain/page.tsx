export default function ExplainPage() {
  return (
    <div className="p-8 max-w-4xl mx-auto animate-fade-up">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Explain Visual</h1>
        <p className="text-slate-400">Upload a diagram or screenshot and get a grounded explanation.</p>
      </div>
      {/* TODO: ImageDropzone, ExplanationCard */}
      <div className="glass rounded-2xl p-12 text-center text-slate-500">
        <p className="text-lg font-medium mb-2">Visual Explainer coming soon</p>
        <p className="text-sm">Add ImageDropzone + ExplanationCard components here.</p>
      </div>
    </div>
  );
}
