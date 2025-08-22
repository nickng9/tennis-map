"use client";
import { useMemo } from "react";
import { useUI } from "@/lib/store";
import clsx from "clsx";

export default function Controls() {
  const { filters, setFilters, years } = useUI();
  const yearsList = useMemo(() => ["All", ...years], [years]);

  return (
    <div className="flex flex-wrap items-end gap-3">
      {/* Tour */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-slate-400">Tour</span>
        {["ALL","ATP","WTA"].map(t => (
          <button
            key={t}
            className={clsx("pill", filters.tour===t && "pill--active")}
            onClick={()=>setFilters({tour: t as any})}
          >{t==="ALL"?"All":t}</button>
        ))}
      </div>

      {/* Surface */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-slate-400">Surface</span>
        {["All","Hard","Clay","Grass"].map(s => (
          <button
            key={s}
            className={clsx("pill", filters.surface===s && "pill--active")}
            onClick={()=>setFilters({surface: s as any})}
          >{s}</button>
        ))}
      </div>

      {/* Year */}
      <div className="flex items-center gap-2">
        <label className="text-xs text-slate-400">Year</label>
        <select
          className="select"
          value={String(filters.year)}
          onChange={(e)=>setFilters({year: e.target.value==="All" ? "All" : Number(e.target.value)})}
        >
          {yearsList.map(y => <option key={y} value={y as any}>{y}</option>)}
        </select>
      </div>

      {/* Search */}
      <div className="flex-1 min-w-[220px]">
        <input
          className="input w-full"
          placeholder="Search player… e.g., Novak Djokovic"
          value={filters.query}
          onChange={(e)=>setFilters({query: e.target.value})}
        />
      </div>

      {/* Color by */}
      <div className="flex items-center gap-2">
        <label className="text-xs text-slate-400">Color by</label>
        <select
          className="select"
          value={filters.colorBy}
          onChange={(e)=>setFilters({colorBy: e.target.value})}
        >
          <option value="tour">Tour</option>
          <option value="none">None</option>
          <optgroup label="Serve">
            <option value="fs_pw">1st Serve PW (z)</option>
            <option value="ss_pw">2nd Serve PW (z)</option>
            <option value="net_rate">Net PW (z)</option>
          </optgroup>
          <optgroup label="Return">
            <option value="ret_vs_fs">Return vs 1st (z)</option>
            <option value="ret_vs_ss">Return vs 2nd (z)</option>
          </optgroup>
          <optgroup label="Rally">
            <option value="rally_0_4">Rally 0–4 (z)</option>
            <option value="rally_5_8">Rally 5–8 (z)</option>
            <option value="rally_9p">Rally 9+ (z)</option>
          </optgroup>
          <optgroup label="Serve direction">
            <option value="srv_dir_wide">Wide (z)</option>
            <option value="srv_dir_body">Body (z)</option>
            <option value="srv_dir_ctr">T (z)</option>
          </optgroup>
        </select>
      </div>
    </div>
  );
}
