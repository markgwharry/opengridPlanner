import { PrintList as PrintListType } from '../utils/openscadExport';
import {
  exportPrintListAsText,
  exportPrintListAsJSON,
  formatParamsForOpenSCAD,
} from '../utils/openscadExport';

interface PrintListProps {
  printList: PrintListType | null;
  onGenerate: () => void;
}

export function PrintList({ printList, onGenerate }: PrintListProps) {
  const handleCopyText = () => {
    if (!printList) return;
    const text = exportPrintListAsText(printList);
    navigator.clipboard.writeText(text);
  };

  const handleCopyJSON = () => {
    if (!printList) return;
    const json = exportPrintListAsJSON(printList);
    navigator.clipboard.writeText(json);
  };

  const handleDownload = () => {
    if (!printList) return;
    const json = exportPrintListAsJSON(printList);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'opengrid-print-list.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="print-list">
      <div className="print-list-header">
        <h3>Print List</h3>
        <button className="generate-btn" onClick={onGenerate}>
          Generate Print List
        </button>
      </div>

      {!printList ? (
        <p className="help-text">
          Place components on the grid, then generate a print list to see what
          you need to print.
        </p>
      ) : (
        <>
          <div className="print-summary">
            <strong>Summary:</strong> {printList.summary}
          </div>

          {printList.boards.length > 0 && (
            <div className="print-section">
              <h4>Boards</h4>
              {printList.boards.map((item) => (
                <PrintItem key={item.id} item={item} />
              ))}
            </div>
          )}

          {printList.components.length > 0 && (
            <div className="print-section">
              <h4>Components</h4>
              {printList.components.map((item) => (
                <PrintItem key={item.id} item={item} />
              ))}
            </div>
          )}

          {printList.boards.length === 0 &&
            printList.components.length === 0 && (
              <p className="no-items">
                No printable components. Cable routes are for planning only.
              </p>
            )}

          <div className="export-actions">
            <button onClick={handleCopyText}>Copy as Text</button>
            <button onClick={handleCopyJSON}>Copy as JSON</button>
            <button onClick={handleDownload}>Download JSON</button>
          </div>
        </>
      )}
    </div>
  );
}

function PrintItem({
  item,
}: {
  item: {
    id: string;
    name: string;
    description: string;
    quantity: number;
    openscadFile: string;
    params: Record<string, string | number | boolean>;
    makerWorldUrl?: string;
    notes?: string;
  };
}) {
  const handleCopyParams = () => {
    const text = formatParamsForOpenSCAD(item.params);
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="print-item">
      <div className="item-header">
        <span className="quantity">{item.quantity}×</span>
        <span className="name">{item.name}</span>
      </div>
      <div className="item-description">{item.description}</div>

      {item.openscadFile && (
        <div className="item-file">
          <span className="label">OpenSCAD:</span>
          <code>{item.openscadFile}</code>
        </div>
      )}

      {item.makerWorldUrl && (
        <div className="item-link">
          <a href={item.makerWorldUrl} target="_blank" rel="noopener noreferrer">
            Open in MakerWorld Customizer →
          </a>
        </div>
      )}

      <details className="params-details">
        <summary>OpenSCAD Parameters</summary>
        <pre className="params-code">
          {formatParamsForOpenSCAD(item.params)}
        </pre>
        <button className="copy-params" onClick={handleCopyParams}>
          Copy Parameters
        </button>
      </details>
    </div>
  );
}
