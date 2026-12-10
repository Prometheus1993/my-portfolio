import { MAS_SITE } from "./masSite";

/** Stacked sandstone volumes and alternating glass galleries, placed on the MAS quay. */
export default function MasMuseum() {
  return (
    <svg viewBox={`0 0 ${MAS_SITE.width} ${MAS_SITE.height}`} fill="none" aria-hidden="true" focusable="false" className="wos-mas-museum">
      <g className="wos-mas-yard">
        <path d="M122 200H215V365H122Z" fill="transparent" />
        <path d="M124 350h90v16h-90Z" fill="#131d24" opacity=".75" />
        {Array.from({ length: 9 }, (_, floor) => {
          const y = 342 - floor * 14;
          const offset = floor % 2 ? 5 : 0;
          return (
            <g key={floor} stroke="#92786b" strokeWidth="1.4">
              <path d={`M${126 + offset} ${y}h75v13h-75Z`} fill={floor % 2 ? "#674f46" : "#76594b"} />
              <path d={`m${201 + offset} ${y} 9-6v13l-9 6Z`} fill="#493c37" />
              <path className="wos-mas-gallery" d={`M${130 + offset} ${y + 2}h67v4h-67Z`} fill="#738990" stroke="none" />
            </g>
          );
        })}
        <path d="m126 229 9-6h75l-9 6Z" fill="#9b7d6c" stroke="#b09682" strokeWidth="1.4" />
        <path d="m137 228 4-2h54l-4 2Z" fill="#3f4546" />
        <path d="M133 352h24v8h-24Z" fill="#8ba2a5" opacity=".6" />
      </g>
    </svg>
  );
}
