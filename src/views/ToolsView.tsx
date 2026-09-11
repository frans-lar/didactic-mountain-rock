import { FamilyEditor } from '../components/FamilyEditor'
import { VarietyTypeEditor } from '../components/VarietyTypeEditor'

/** Verktyg: det som ställs in en gång och sedan används på de andra sidorna. */
export function ToolsView() {
  return (
    <div className="stack">
      <FamilyEditor />
      <VarietyTypeEditor />
    </div>
  )
}
