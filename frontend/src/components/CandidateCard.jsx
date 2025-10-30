import React from 'react'


export default function CandidateCard({ candidate, selected, onSelect }){
return (
<div onClick={onSelect} className={`p-4 rounded-lg border ${selected? 'border-indigo-600 shadow-md' : 'border-gray-200'} cursor-pointer bg-white`}>
<div className="flex justify-between items-center">
<h3 className="font-bold">{candidate.name}</h3>
<span className="text-sm px-3 py-1 rounded-full bg-indigo-50 text-indigo-600">{candidate.party}</span>
</div>
<p className="text-sm italic text-gray-600 mt-2">"{candidate.motto}"</p>
</div>
)
}