import React, { useEffect, useState } from 'react';
import API from '../api/client';
import { useNavigate } from 'react-router-dom';
import { FaInfoCircle, FaCalendarAlt } from 'react-icons/fa';

// Candidate Card
const EnhancedCandidateCard = ({ candidate, selected, onSelect }) => (
  <div
    onClick={onSelect}
    className={`p-6 rounded-xl border-4 transition-all duration-300 transform hover:scale-[1.03] hover:shadow-2xl cursor-pointer
      ${selected
        ? 'border-cyan-600 bg-cyan-50 shadow-cyan-400/50 shadow-xl animate-pulse-once'
        : 'border-gray-200 bg-white hover:border-cyan-400'
      }`}
    style={{ animation: selected ? 'pulse 1s ease-in-out 1' : 'none' }}
  >
    <div className="flex justify-between items-start">
      <h3 className={`text-xl font-bold ${selected ? 'text-cyan-800' : 'text-gray-800'}`}>
        {candidate.name}
      </h3>
      <span className={`text-sm font-semibold p-1 px-3 rounded-full ${selected ? 'bg-cyan-600 text-white' : 'bg-gray-200 text-gray-600'}`}>
        {candidate.party}
      </span>
    </div>
    <p className="italic text-gray-600 mt-2 text-sm">{candidate.motto}</p>
    <div className="mt-3 flex gap-4 text-xs text-gray-500 border-t pt-2">
      <p>🗳️ Constituency: {candidate.constituency || 'Central'}</p>
      <p>👤 Age: {candidate.age || 'N/A'}</p>
    </div>
  </div>
);

export default function PrePoll() {
  const [candidates, setCandidates] = useState([]);
  const [electionName, setElectionName] = useState('Loading Poll...');
  const [selected, setSelected] = useState(localStorage.getItem('pre_vote_candidate') || null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    API.get('/vote/candidates')
      .then((r) => {
        if(!mounted) return;
        setCandidates(r.data.candidates || []);
        setElectionName(r.data.electionName || 'No Active Election');
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setElectionName('Error loading poll.');
        setLoading(false);
      });
    return () => { mounted = false }
  }, []);

  function proceed() {
    if (!selected) return alert('Please select a candidate first');
    localStorage.setItem('pre_vote_candidate', String(selected));
    navigate('/register');
  }

  return (
    <div className="min-h-screen w-full bg-gray-50 p-6 md:p-10">
      <header className="mb-8">
        <h1 className="text-5xl font-extrabold text-gray-900 mb-2">{electionName}</h1>
        <p className="text-xl font-light text-cyan-600">
          Your Voice, Your Vote. Pre-select your choice to speed up the voting process.
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Left Panel */}
        <aside className="lg:w-1/4 bg-teal-50 rounded-xl p-6 border-l-4 border-teal-500 shadow-md">
          <h2 className="text-2xl font-bold text-teal-800 mb-4 flex items-center gap-2">
            <FaInfoCircle className="text-teal-600" /> Voting Guidance
          </h2>
          <ol className="list-decimal list-inside text-gray-700 space-y-2 text-sm">
            <li>Select your desired candidate by clicking on their card below.</li>
            <li>Proceed to the registration/login page.</li>
            <li>Verify your identity (Login/Register).</li>
            <li>Cast your final vote on the next screen.</li>
            <li>Your pre-selection is a preference and can be changed later.</li>
          </ol>

          <div className="mt-6 border-t pt-4">
            <h3 className="text-lg font-semibold text-teal-700 flex items-center gap-2 mb-2">
              <FaCalendarAlt /> Key Election Facts
            </h3>
            <p className="text-gray-600 text-sm mb-1">
              <strong>Date/Time:</strong> {new Date().toLocaleString()} - Active
            </p>
            <p className="text-gray-600 text-sm">
              <strong>Total Candidates:</strong> {candidates.length}
            </p>
          </div>
        </aside>

        {/* Right Panel */}
        <section className="lg:w-3/4 flex flex-col gap-6">
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-cyan-600"></div>
              <p className="ml-4 text-cyan-600 font-medium">Loading Candidates...</p>
            </div>
          ) : candidates.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {candidates.map((c) => (
                  <EnhancedCandidateCard
                    key={c.id}
                    candidate={c}
                    selected={String(selected) === String(c.id)}
                    onSelect={() => setSelected(String(c.id))}
                  />
                ))}
              </div>

              <div className="mt-8 flex justify-between items-center border-t pt-5">
                <button
                  onClick={() => { setSelected(null); localStorage.removeItem('pre_vote_candidate'); }}
                  className="text-sm bg-blue-600 text-white px-4 py-2 rounded-full hover:bg-blue-700 transition duration-200 font-medium"
                >
                  Reset Selection
                </button>
                <button
                  onClick={proceed}
                  disabled={!selected}
                  className={`px-8 py-3 rounded-full font-bold transition-all duration-300 transform
                    ${selected
                      ? 'bg-cyan-600 text-white hover:bg-cyan-700 hover:shadow-lg'
                      : 'bg-gray-300 text-gray-600 cursor-not-allowed'
                    }`}
                >
                  {selected ? 'Proceed to Registration/Login →' : 'Select a Candidate to Proceed'}
                </button>
              </div>
            </>
          ) : (
            <p className="text-gray-500 p-5 bg-gray-100 rounded-lg">
              No candidates available for voting. Please check with the system administrator.
            </p>
          )}
        </section>
      </div>

      {/* Pulse Animation */}
      <style>{`
        @keyframes pulse {
          0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(6, 182, 212, 0.4); }
          70% { transform: scale(1); box-shadow: 0 0 0 8px rgba(6, 182, 212, 0); }
          100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(6, 182, 212, 0); }
        }
        .animate-pulse-once {
          animation: pulse 1s ease-in-out 1;
        }
        .animate-pulse-slow {
          animation: pulse 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
