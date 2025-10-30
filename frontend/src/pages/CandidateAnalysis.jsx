import React, { useEffect, useState } from 'react';
import API, { setAdminSecret } from '../api/client';
import { useNavigate } from 'react-router-dom';
import { Bar } from 'react-chartjs-2';
import Chart from 'chart.js/auto';

export default function CandidateAnalysis() {
  const [candidates, setCandidates] = useState([]);
  const [selectedCandidate, setSelectedCandidate] = useState('');
  const [regionVotes, setRegionVotes] = useState({});
  const [adminSecret, setAdminSecretInput] = useState('');
  const navigate = useNavigate();

  // ✅ Fetch candidate list on page load
  useEffect(() => {
    API.get('/vote/candidates')
      .then((res) => {
        setCandidates(res.data.candidates || []);
      })
      .catch((err) => {
        console.error(err);
        alert('❌ Failed to fetch candidate list. Please check your backend connection.');
      });
  }, []);

  // ✅ Fetch region votes when candidate + adminSecret are provided
  useEffect(() => {
    if (!selectedCandidate || !adminSecret) return;

    setAdminSecret(adminSecret); // attach secret to API headers
    API.get(`/admin/candidate/${selectedCandidate}`)
      .then((res) => {
        setRegionVotes(res.data.votesByLocation || {});
      })
      .catch((err) => {
        console.error(err);
        alert('❌ Failed to fetch regional data. Check Admin Secret or backend route.');
        setRegionVotes({});
      });
  }, [selectedCandidate, adminSecret]);

  // ✅ Handle candidate change
  const handleCandidateChange = (e) => {
    setSelectedCandidate(e.target.value);
  };

  // ✅ Analyze highest and lowest performing regions
  const entries = Object.entries(regionVotes || {});
  const sorted = [...entries].sort((a, b) => b[1] - a[1]);
  const highest = sorted[0] || ['N/A', 0];
  const lowest = sorted[sorted.length - 1] || ['N/A', 0];

  // ✅ Chart setup
  const chartData = {
    labels: entries.map((r) => r[0]),
    datasets: [
      {
        label: selectedCandidate ? `Votes for ${selectedCandidate}` : 'Votes',
        data: entries.map((r) => r[1]),
        backgroundColor: entries.map((r) =>
          r[0] === highest[0]
            ? 'rgba(16,185,129,0.8)' // Highlight highest region in green
            : r[0] === lowest[0]
            ? 'rgba(239,68,68,0.8)' // Highlight lowest region in red
            : 'rgba(59,130,246,0.8)' // Default blue
        ),
        borderColor: '#ffffff',
        borderWidth: 1,
      },
    ],
  };

  // ✅ Chart options
  const chartOptions = {
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      title: {
        display: true,
        text: `Regional Vote Distribution for ${selectedCandidate}`,
        font: { size: 16 },
      },
    },
    scales: {
      y: { beginAtZero: true, ticks: { precision: 0 } },
    },
  };

  return (
    <div className="max-w-6xl mx-auto p-8 bg-white rounded-xl shadow-2xl mt-10 border-t-8 border-teal-600">
      {/* Header */}
      <div className="border-b-2 border-teal-200 pb-4 mb-6">
        <h2 className="text-3xl font-extrabold text-teal-800">Candidate Regional Analysis 📈</h2>
        <p className="text-gray-600 mt-1 text-sm">
          View performance per region and identify areas for improvement.
        </p>
      </div>

      {/* Admin Secret Field */}
      <div className="mb-6 flex flex-col sm:flex-row items-center gap-3 bg-gray-50 p-4 rounded-lg border">
        <label className="font-semibold text-gray-700 whitespace-nowrap">Admin Secret:</label>
        <input
          type="password"
          placeholder="Enter Admin Secret"
          value={adminSecret}
          onChange={(e) => setAdminSecretInput(e.target.value)}
          className="border p-3 rounded-lg flex-grow focus:ring-2 focus:ring-teal-500"
        />
      </div>

      {/* Candidate Selector */}
      <div className="mb-8 flex items-center gap-3">
        <label className="font-semibold text-gray-700">Select Candidate:</label>
        <select
          className="border p-3 rounded-lg flex-grow"
          value={selectedCandidate}
          onChange={handleCandidateChange}
        >
          <option value="">-- Select Candidate --</option>
          {candidates.map((c) => (
            <option key={c.id || c._id} value={c.id || c._id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Display Region Data */}
      {selectedCandidate && (
        <>
          {entries.length > 0 ? (
            <>
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                <div className="p-6 bg-green-50 border-l-4 border-green-600 rounded-lg shadow-md">
                  <h4 className="font-bold text-lg mb-2 text-green-700">🏆 Highest Votes Region</h4>
                  <p className="text-gray-800 text-base">
                    {highest[0]} — <strong>{highest[1]}</strong> votes
                  </p>
                </div>
                <div className="p-6 bg-red-50 border-l-4 border-red-600 rounded-lg shadow-md">
                  <h4 className="font-bold text-lg mb-2 text-red-700">⚠️ Lowest Votes Region</h4>
                  <p className="text-gray-800 text-base">
                    {lowest[0]} — <strong>{lowest[1]}</strong> votes
                  </p>
                </div>
              </div>

              {/* Chart */}
              <div className="p-6 bg-blue-50 border-t-4 border-blue-600 rounded-lg shadow-xl mb-8">
                <div className="h-80">
                  <Bar data={chartData} options={chartOptions} />
                </div>
              </div>

              {/* Suggested Action */}
              <div className="p-6 bg-yellow-50 border-l-4 border-yellow-600 rounded-lg shadow-xl">
                <h4 className="font-bold text-lg mb-2 text-yellow-800">📢 Suggested Action</h4>
                <p className="text-gray-800 text-base leading-relaxed">
                  Focus campaign efforts and voter engagement in{' '}
                  <strong>{lowest[0]}</strong> to improve turnout. Maintain strong support in{' '}
                  <strong>{highest[0]}</strong> for consistent performance.
                </p>
              </div>
            </>
          ) : (
            <p className="text-gray-500 italic text-center mt-10">
              No regional voting data found for this candidate.
            </p>
          )}
        </>
      )}

      {!selectedCandidate && (
        <p className="text-gray-500 italic text-center mt-10">
          Please select a candidate and enter the admin secret to view analytics.
        </p>
      )}
    </div>
  );
}
