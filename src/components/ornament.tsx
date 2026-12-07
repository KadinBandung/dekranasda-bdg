export function Ornament({ className = "" }: { className?: string }) {
  return <svg className={className} viewBox="0 0 220 280" fill="none" aria-hidden="true">
    <g stroke="currentColor" strokeWidth="1.1" strokeLinecap="round">
      <path d="M117 274C89 207 108 130 156 55M114 230C70 228 32 202 29 169C66 166 95 187 114 230ZM105 187C143 179 178 148 179 116C142 121 117 150 105 187ZM115 139C82 125 66 96 71 67C102 77 117 103 115 139ZM138 84C123 48 129 20 152 6C168 32 163 63 138 84ZM114 239C151 236 184 218 198 190C163 184 132 204 114 239Z" />
      <path d="M114 230L47 184M105 187L164 132M115 139L80 83M138 84L151 23M114 239L181 204" opacity=".55" />
      <path d="M42 104C17 85 20 60 42 61C49 39 72 50 64 73C87 76 82 100 61 99C55 121 35 124 42 104Z" />
      <circle cx="51" cy="82" r="5" />
    </g>
  </svg>;
}
