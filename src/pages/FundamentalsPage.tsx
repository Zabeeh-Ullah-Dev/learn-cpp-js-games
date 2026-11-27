import React from 'react';
import { ModuleCurriculumView } from '../components/learning/ModuleCurriculumView';
import { FUNDAMENTALS_MODULES } from '../data/fundamentals/modules';

export const FundamentalsPage: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <ModuleCurriculumView
        trackTitle="Programming Fundamentals"
        trackSubtitle="11 core computer science modules covering variables, control flow, memory models, functions, arrays, strings, pointers, and Big-O complexity in both C++ and JavaScript."
        modules={FUNDAMENTALS_MODULES}
        accentHex="#22D3EE"
      />
    </div>
  );
};
