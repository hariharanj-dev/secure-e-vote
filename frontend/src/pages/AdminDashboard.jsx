import React, { useEffect, useState } from 'react'
import API, { setAdminSecret } from '../api/client'
import { Bar, Pie } from 'react-chartjs-2' // Added Pie for gender distribution
import Chart from 'chart.js/auto'
import ElectionManager from '../components/ElectionManager'

// Import the real LocationMap component
import LocationMap from '../components/LocationMap'; 

// --- HELPER COMPONENTS ---

// 1. Component to generate explanatory text for a chart
function DataExplanation({ title, dataObj, analytics }) {
    if (!dataObj || Object.keys(dataObj).length === 0) {
        return <p className="text-gray-500 italic text-sm mt-3">No data to analyze yet.</p>;
    }

    const total = Object.values(dataObj).reduce((sum, value) => sum + value, 0);
    const sortedEntries = Object.entries(dataObj).sort(([, a], [, b]) => b - a);
    const [leaderKey, leaderValue] = sortedEntries[0];

    let explanation = '';
    let insightClass = 'text-gray-700';

    switch (title) {
        case "Votes per Candidate":
            const winnerPercent = ((leaderValue / total) * 100).toFixed(1);
            explanation = `**${leaderKey}** is currently leading with **${leaderValue} votes** (${winnerPercent}% of the total votes). The gap between the top two candidates is critical to watch.`;
            insightClass = leaderValue > total * 0.5 ? 'text-green-700 font-bold' : 'text-orange-700 font-bold';
            break;

        case "Voter Age Group Distribution":
            explanation = `The highest voting turnout is observed in the **${leaderKey}** age group, contributing ${leaderValue} voters. This demographic is the most engaged.`;
            insightClass = 'text-indigo-700 font-bold';
            break;
            
        case "Voter Gender Distribution":
            const nonLeaderKey = sortedEntries[1] ? sortedEntries[1][0] : 'N/A';
            const nonLeaderValue = sortedEntries[1] ? sortedEntries[1][1] : 0;
            const difference = Math.abs(leaderValue - nonLeaderValue);
            explanation = `**${leaderKey}** has the highest participation (${leaderValue} voters). The gender difference in participation is ${difference} voters.`;
            insightClass = difference > total * 0.1 ? 'text-red-700 font-bold' : 'text-green-700 font-bold';
            break;

        case "Votes by Location/State":
            explanation = `The **${leaderKey}** location currently shows the highest voter engagement with ${leaderValue} votes cast. Strategic voter outreach should focus on lower turnout areas.`;
            insightClass = 'text-purple-700 font-bold';
            break;

        default:
            explanation = `Leading Category: **${leaderKey}** with ${leaderValue} entries.`;
            break;
    }

    return (
        <div className="mt-3 p-3 bg-white border-l-4 border-gray-300 rounded-md">
            <h5 className="text-sm font-semibold text-gray-800 mb-1">Current Data Insight:</h5>
            <p className={`text-sm ${insightClass}`} dangerouslySetInnerHTML={{ __html: explanation }} />
        </div>
    );
}

// 2. Component for Chart Visualization
function ChartBox({ title, dataObj, colorClass, borderColor, chartType = 'bar' }){
    const labels = Object.keys(dataObj || {})
    const dataValues = Object.values(dataObj || {})
    const isPie = chartType === 'pie';

    // Generate colors dynamically for Pie/Doughnut charts
    const backgroundColors = isPie 
        ? ['rgba(239, 68, 68, 0.8)', 'rgba(52, 211, 153, 0.8)', 'rgba(251, 191, 36, 0.8)', 'rgba(129, 140, 248, 0.8)']
        : ['rgba(6, 182, 212, 0.7)']; // Cyan for bar chart

    const data = { 
        labels, 
        datasets: [{ 
            label: title, 
            data: dataValues, 
            backgroundColor: isPie ? backgroundColors : backgroundColors[0],
            borderColor: isPie ? 'white' : backgroundColors[0].replace('0.7', '1'),
            borderWidth: isPie ? 2 : 1 
        }] 
    }
    
    // Use Bar or Pie based on prop
    const ChartComponent = isPie ? Pie : Bar;
    
    return (
        <div className={`p-6 ${colorClass} border-t-4 ${borderColor} rounded-lg shadow-xl transition hover:shadow-2xl`}>
            <h4 className="font-extrabold text-xl text-gray-800 mb-4">{title}</h4>
            {labels.length > 0 ? (
                <div className="h-64">
                    <ChartComponent data={data} options={{ maintainAspectRatio: false }} />
                </div>
            ) : (
                <p className="text-base text-gray-500 py-10 text-center">No data available for visualization.</p>
            )}
            <DataExplanation title={title} dataObj={dataObj} />
        </div>
    )
}

// Removed the simulated LocationMap function. It is now in '../components/LocationMap.jsx'

// --- MAIN COMPONENT ---

export default function AdminDashboard(){
    const [analytics, setAnalytics] = useState(null)
    const [voters, setVoters] = useState([])
    const [adminPass, setAdminPass] = useState('')

    async function fetchAll(){
        if (!adminPass) {
            alert('Please enter the Admin Secret first.');
            return;
        }
        try{
            setAdminSecret(adminPass)
            const res = await API.get('/admin/analytics')
            setAnalytics(res.data)
            const v = await API.get('/admin/voters')
            setVoters(v.data.voters)
        }catch(err){
            alert(err.response?.data?.error || 'Admin fetch failed. Check your Admin Secret.')
            setAnalytics(null)
            setVoters([])
        }
    }

    useEffect(()=>{},[]) // Retained the empty useEffect

    return (
        // Main container: Clean background, minimal outer shadow
        <div className="bg-white p-8 rounded-xl shadow-2xl border-t-8 border-gray-100 max-w-6xl mx-auto my-10">
            
            {/* Header with official color and clear title */}
            <div className="border-b-4 border-teal-600 pb-3 mb-8">
                <h2 className="text-4xl font-extrabold text-teal-800">E-Vote Central Command Dashboard 📊</h2>
                <p className="text-base text-gray-500 mt-1">Authorized Access Only. All actions are logged.</p>
            </div>
            
            {/* Admin Authentication Area */}
            <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg mb-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <label className="text-gray-600 font-bold whitespace-nowrap text-lg">Admin Secret:</label>
                <input 
                    type="password" 
                    placeholder="Enter Administration PIN/Secret" 
                    value={adminPass} 
                    onChange={e=>setAdminPass(e.target.value)} 
                    className="flex-grow p-3 border-2 border-gray-300 rounded-lg focus:ring-teal-500 focus:border-teal-500 transition duration-150 text-lg" 
                />
                <button 
                    onClick={fetchAll} 
                    className="bg-teal-600 text-white px-6 py-3 rounded-lg hover:bg-teal-700 transition duration-150 font-bold shadow-lg min-w-[150px]"
                >
                    Load Data
                </button>
            </div>

            {/* Election Manager Section */}
            <ElectionManager adminPass={adminPass} />
            
            {/* Analytics Section */}
            {analytics && (
                <div className="mt-12">
                    <h3 className="text-3xl font-bold text-teal-700 mb-8 border-b-2 border-teal-200 pb-3">Real-Time Election Analytics</h3>
                    
                    {/* Key Metric Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                        {/* Total Votes Card */}
                        <div className="p-6 bg-teal-50 border-l-4 border-teal-600 rounded-lg shadow-xl transition hover:scale-[1.01]">
                            <h4 className="font-medium text-lg text-teal-800 uppercase tracking-wider">Total Valid Votes Cast</h4>
                            <div className="text-6xl font-extrabold text-teal-900 mt-2 animate-pulse-slow">{analytics.totalVotes}</div>
                        </div>
                        {/* Registered Voters Card */}
                        <div className="p-6 bg-blue-50 border-l-4 border-blue-600 rounded-lg shadow-xl transition hover:scale-[1.01]">
                            <h4 className="font-medium text-lg text-blue-800 uppercase tracking-wider">Total Registered Voters</h4>
                            <div className="text-6xl font-extrabold text-blue-900 mt-2">{analytics.totalVoters}</div>
                        </div>
                        {/* Turnout Percentage Card */}
                        <div className="p-6 bg-yellow-50 border-l-4 border-yellow-600 rounded-lg shadow-xl transition hover:scale-[1.01]">
                            <h4 className="font-medium text-lg text-yellow-800 uppercase tracking-wider">Voter Turnout %</h4>
                            <div className="text-6xl font-extrabold text-yellow-900 mt-2">{((analytics.totalVotes / analytics.totalVoters) * 100 || 0).toFixed(1)}%</div>
                        </div>
                    </div>

                    <h3 className="text-2xl font-bold text-teal-700 mb-6 border-b pb-2">Voting & Demographic Analysis</h3>
                    
                    {/* Charts Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Candidate Chart */}
                        <ChartBox title="Votes per Candidate" dataObj={analytics.perCandidate} colorClass="bg-red-50" borderColor="border-red-500" />
                        {/* Age Chart */}
                        <ChartBox title="Voter Age Group Distribution" dataObj={analytics.ageGroup} colorClass="bg-green-50" borderColor="border-green-500" />
                        {/* Gender Chart (Now a Pie Chart) */}
                        <ChartBox title="Voter Gender Distribution" dataObj={analytics.gender} colorClass="bg-yellow-50" borderColor="border-yellow-500" chartType='pie' />
                        {/* Location Map Integration */}
                        {/* The new LocationMap component is used here */}
                        <LocationMap locationData={analytics.location} /> 
                    </div>

                    {/* All Voters Table */}
                    <div className="mt-12">
                        <h3 className="text-2xl font-bold text-teal-700 mb-4 border-b pb-2">Registered Voters List (Detailed)</h3>
                        <div className="overflow-x-auto bg-gray-50 border rounded-xl shadow-inner">
                            <table className="min-w-full divide-y divide-gray-300">
                                <thead className="bg-teal-700 text-white uppercase text-sm tracking-wider">
                                    <tr>
                                        <th scope="col" className="px-6 py-3 text-left font-extrabold">Name</th>
                                        <th scope="col" className="px-6 py-3 text-left font-extrabold">Voter ID</th>
                                        <th scope="col" className="px-6 py-3 text-left font-extrabold">Age</th>
                                        <th scope="col" className="px-6 py-3 text-left font-extrabold">Gender</th>
                                        <th scope="col" className="px-6 py-3 text-left font-extrabold">Location</th>
                                        <th scope="col" className="px-6 py-3 text-center font-extrabold">Voted?</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {voters.map((v, index) => (
                                        <tr key={v.voterId} className={index % 2 === 0 ? 'bg-white hover:bg-teal-50 transition' : 'bg-gray-50 hover:bg-teal-50 transition'}>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{v.name}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-mono">{v.voterId}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{v.age}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{v.gender}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{v.location}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                <span className={`px-3 py-1 inline-flex text-xs leading-5 font-bold rounded-full ${v.hasVoted ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                    {v.hasVoted ? 'YES' : 'NO'}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}