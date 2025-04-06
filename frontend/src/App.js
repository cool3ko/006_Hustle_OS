import './App.css';
import { useState } from 'react';
import ApiTest from './components/ApiTest';
import TaskManager from './components/TaskManager';

function App() {
  const [activeTab, setActiveTab] = useState('auth');

  return (
    <div className="App">
      <header className="App-header">
        <h1>Hustle OS</h1>
      </header>
      <main>
        <div className="container">
          <div className="tabs">
            <button 
              className={`tab ${activeTab === 'auth' ? 'active' : ''}`}
              onClick={() => setActiveTab('auth')}
            >
              Authentication
            </button>
            <button 
              className={`tab ${activeTab === 'tasks' ? 'active' : ''}`}
              onClick={() => setActiveTab('tasks')}
            >
              Task Manager
            </button>
          </div>
          
          {activeTab === 'auth' && <ApiTest />}
          {activeTab === 'tasks' && <TaskManager />}
        </div>
      </main>
    </div>
  );
}

export default App;
