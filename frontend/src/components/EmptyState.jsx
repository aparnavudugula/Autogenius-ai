import { CarFront, SearchX } from "lucide-react";

export default function EmptyState({ title = "Nothing here yet", hint, icon: Icon = SearchX, action }) {
  return (
    <div className="card mx-auto flex max-w-md flex-col items-center gap-4 p-10 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-accent/15">
        {Icon === "car" ? <CarFront size={28} className="text-accent" /> : <Icon size={28} className="text-accent" />}
      </span>
      <div>
        <h3 className="font-display text-lg font-bold">{title}</h3>
        {hint && <p className="mt-1 text-sm text-slate-400">{hint}</p>}
      </div>
      {action}
    </div>
  );
}
