import { motion } from 'framer-motion';
import { Moon } from 'lucide-react';
import React from 'react';

import type { FoodLog, HealthMetricField } from '../../types';
import { NumberInput } from '../ui';

interface SleepSectionProps {
  foodLog: FoodLog;
  onUpdate: (field: HealthMetricField, value: string | number) => void;
}

const SleepSection: React.FC<SleepSectionProps> = ({ foodLog, onUpdate }) => {
  return (
    <motion.div
      className="food-section"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      whileHover={{ scale: 1.02, y: -4 }}
    >
      <div className="flex items-center gap-6 mb-6">
        <motion.div
          className="w-14 h-14 rounded-2xl bg-white/90 backdrop-blur-xl border border-white/50 flex items-center justify-center shadow-lg"
          whileHover={{ scale: 1.05, rotate: 5 }}
          whileTap={{ scale: 0.95 }}
        >
          <Moon className="w-7 h-7 text-purple-600" />
        </motion.div>
        <h3 className="text-2xl font-semibold text-gray-900">Sleep</h3>
      </div>

      <div className="space-y-3">
        <div>
          <label className="form-label">Quality of Sleep</label>
          <div className="mt-3">
            <input
              type="range"
              min="0"
              max="100"
              value={foodLog.sleepQuality}
              onChange={e =>
                onUpdate('sleepQuality', parseInt(e.target.value, 10))
              }
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Poor</span>
              <span>Fair</span>
              <span>Excellent</span>
            </div>
          </div>
          {foodLog.sleepQuality > 0 && (
            <motion.div
              className="mt-2 text-center"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <span className="inline-flex items-center gap-2 px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">
                <Moon className="w-4 h-4" />
                {foodLog.sleepQuality}%
                {foodLog.sleepQuality <= 20 && ' — Very Poor'}
                {foodLog.sleepQuality > 20 &&
                  foodLog.sleepQuality <= 40 &&
                  ' — Poor'}
                {foodLog.sleepQuality > 40 &&
                  foodLog.sleepQuality <= 60 &&
                  ' — Fair'}
                {foodLog.sleepQuality > 60 &&
                  foodLog.sleepQuality <= 80 &&
                  ' — Good'}
                {foodLog.sleepQuality > 80 && ' — Excellent'}
              </span>
            </motion.div>
          )}
        </div>

        <div>
          <label className="form-label">Hours of Sleep</label>
          <NumberInput
            label="Hours of Sleep"
            value={foodLog.sleepHours}
            onChange={value => onUpdate('sleepHours', value)}
            placeholder="8.0"
            min="0"
          />
        </div>
      </div>
    </motion.div>
  );
};

export default SleepSection;
