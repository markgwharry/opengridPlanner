import { useEffect } from 'react';
import {
  AreaInput,
  BoardRecommendation,
  ComponentPalette,
  GridVisualizer,
  ComponentEditor,
  PrintList,
} from './components';
import { usePlanner } from './hooks/usePlanner';
import './App.css';

function App() {
  const {
    state,
    setDimensions,
    toggleUnits,
    selectLayout,
    setActiveTool,
    addComponent,
    updateComponent,
    deleteComponent,
    selectComponent,
    moveComponent,
    rotateComponent,
    clearComponents,
    generateList,
    selectedComponent,
  } = usePlanner();

  // Initialize with default dimensions
  useEffect(() => {
    setDimensions(500, 300);
  }, [setDimensions]);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'r' || e.key === 'R') {
        if (state.selectedComponentId) {
          rotateComponent(state.selectedComponentId);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [state.selectedComponentId, rotateComponent]);

  const handleCellClick = (position: { x: number; y: number }) => {
    if (
      state.activeTool &&
      state.activeTool !== 'select' &&
      state.activeTool !== 'delete'
    ) {
      addComponent(state.activeTool, position);
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>openGrid Planner</h1>
        <p className="subtitle">
          Plan your cable management layout and generate a print list
        </p>
      </header>

      <main className="app-main">
        <aside className="sidebar left-sidebar">
          <AreaInput
            widthMm={state.widthMm}
            heightMm={state.heightMm}
            useInches={state.useInches}
            onDimensionsChange={setDimensions}
            onToggleUnits={toggleUnits}
          />

          <BoardRecommendation
            layouts={state.boardLayouts}
            selectedLayout={state.selectedLayout}
            onSelectLayout={selectLayout}
          />
        </aside>

        <section className="main-content">
          <GridVisualizer
            layout={state.selectedLayout}
            components={state.components}
            selectedComponentId={state.selectedComponentId}
            activeTool={state.activeTool}
            onCellClick={handleCellClick}
            onComponentSelect={selectComponent}
            onComponentMove={moveComponent}
            onComponentDelete={deleteComponent}
          />
        </section>

        <aside className="sidebar right-sidebar">
          <ComponentPalette
            activeTool={state.activeTool}
            onSelectTool={setActiveTool}
            onClear={clearComponents}
          />

          <ComponentEditor
            component={selectedComponent}
            onUpdate={updateComponent}
            onRotate={rotateComponent}
            onDelete={deleteComponent}
          />

          <PrintList printList={state.printList} onGenerate={generateList} />
        </aside>
      </main>

      <footer className="app-footer">
        <p>
          openGrid Planner • Compatible with{' '}
          <a
            href="https://www.opengrid.world/"
            target="_blank"
            rel="noopener noreferrer"
          >
            openGrid
          </a>{' '}
          and{' '}
          <a
            href="https://github.com/AndyLevesque/QuackWorks"
            target="_blank"
            rel="noopener noreferrer"
          >
            QuackWorks/Underware
          </a>
        </p>
      </footer>
    </div>
  );
}

export default App;
