import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';

interface InterviewConfig {
  type: string;
  role: string;
  company: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Mixed';
  topics: string[];
  questionCount: number;
  focusAreas: string[];
}

interface InterviewConfigDialogProps {
  open: boolean;
  onConfigStart: (config: InterviewConfig) => void;
  role: string;
  type: string;
  company: string;
}

const TOPICS_BY_TYPE = {
  Behavioral: [
    'Team Collaboration',
    'Problem Solving',
    'Leadership',
    'Communication',
    'Conflict Resolution',
    'Time Management',
    'Adaptability',
  ],
  Technical: [
    'Data Structures',
    'Algorithms',
    'System Design',
    'Database Design',
    'API Design',
    'Scalability',
    'Code Quality',
  ],
  'Case Study': [
    'Business Analysis',
    'Product Strategy',
    'Metrics & Analytics',
    'Market Research',
    'Solution Design',
    'Trade-offs',
  ],
};

const FOCUS_AREAS_BY_ROLE = {
  'Software Engineer': [
    'Full Stack Knowledge',
    'Backend Systems',
    'Frontend UI/UX',
    'DevOps & Deployment',
    'Testing',
  ],
  'Frontend Developer': [
    'React/Vue/Angular',
    'CSS & Styling',
    'Performance',
    'Accessibility',
    'Browser APIs',
  ],
  'Backend Developer': [
    'REST APIs',
    'Databases',
    'Caching',
    'Microservices',
    'Authentication',
  ],
  'Full Stack Developer': [
    'End-to-end Architecture',
    'Database Design',
    'API Development',
    'Frontend Framework',
    'DevOps',
  ],
  'Data Scientist': [
    'Machine Learning',
    'Statistical Analysis',
    'Data Visualization',
    'Big Data Tools',
    'Deep Learning',
  ],
  'DevOps Engineer': [
    'CI/CD Pipelines',
    'Infrastructure as Code',
    'Kubernetes',
    'Cloud Platforms',
    'Monitoring',
  ],
  'Product Manager': [
    'Product Strategy',
    'User Research',
    'Metrics',
    'Roadmap Planning',
    'Stakeholder Management',
  ],
  'UX Designer': [
    'Design Thinking',
    'User Research',
    'Prototyping',
    'Accessibility',
    'Design Systems',
  ],
};

export default function InterviewConfigDialog({
  open,
  onConfigStart,
  role,
  type,
  company,
}: InterviewConfigDialogProps) {
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard' | 'Mixed'>('Medium');
  const [questionCount, setQuestionCount] = useState(15);
  const [topics, setTopics] = useState<string[]>([]);
  const [focusAreas, setFocusAreas] = useState<string[]>([]);

  const typedTopics = TOPICS_BY_TYPE[type as keyof typeof TOPICS_BY_TYPE] || [];
  const typedFocusAreas = FOCUS_AREAS_BY_ROLE[role as keyof typeof FOCUS_AREAS_BY_ROLE] || [];

  const handleTopicToggle = (topic: string) => {
    setTopics(prev =>
      prev.includes(topic) ? prev.filter(t => t !== topic) : [...prev, topic]
    );
  };

  const handleFocusAreaToggle = (area: string) => {
    setFocusAreas(prev =>
      prev.includes(area) ? prev.filter(a => a !== area) : [...prev, area]
    );
  };

  const handleStart = () => {
    onConfigStart({
      type,
      role,
      company,
      difficulty,
      topics: topics.length > 0 ? topics : typedTopics,
      focusAreas: focusAreas.length > 0 ? focusAreas : typedFocusAreas,
      questionCount,
    });
  };

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Configure Your Interview</DialogTitle>
          <DialogDescription>
            Customize your interview experience by selecting difficulty, topics, and focus areas.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Interview Summary */}
          <div className="grid grid-cols-3 gap-4 p-4 bg-slate-100 rounded-lg">
            <div>
              <p className="text-sm text-slate-600">Type</p>
              <p className="font-semibold">{type}</p>
            </div>
            <div>
              <p className="text-sm text-slate-600">Role</p>
              <p className="font-semibold">{role}</p>
            </div>
            <div>
              <p className="text-sm text-slate-600">Company</p>
              <p className="font-semibold">{company}</p>
            </div>
          </div>

          {/* Difficulty Level */}
          <div>
            <Label className="text-base font-semibold mb-3 block">Difficulty Level</Label>
            <RadioGroup value={difficulty} onValueChange={(val: any) => setDifficulty(val)}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="Easy" id="easy" />
                <Label htmlFor="easy" className="cursor-pointer">
                  Easy - Building blocks & fundamentals
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="Medium" id="medium" />
                <Label htmlFor="medium" className="cursor-pointer">
                  Medium - Mid-level depth (Recommended)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="Hard" id="hard" />
                <Label htmlFor="hard" className="cursor-pointer">
                  Hard - Advanced & complex scenarios
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="Mixed" id="mixed" />
                <Label htmlFor="mixed" className="cursor-pointer">
                  Mixed - Adaptive difficulty
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Question Count */}
          <div>
            <Label className="text-base font-semibold mb-3 block">
              Number of Questions: <span className="text-blue-600">{questionCount}</span>
            </Label>
            <Slider
              value={[questionCount]}
              onValueChange={val => setQuestionCount(val[0])}
              min={5}
              max={30}
              step={1}
              className="w-full"
            />
            <p className="text-xs text-slate-500 mt-2">
              {questionCount} × ~2 min/question = ~{Math.round((questionCount * 2) / 60)} hours
            </p>
          </div>

          {/* Topics/Categories */}
          <div>
            <Label className="text-base font-semibold mb-3 block">
              Topics (Select or auto-select all)
            </Label>
            <div className="grid grid-cols-2 gap-3">
              {typedTopics.map(topic => (
                <div key={topic} className="flex items-center space-x-2">
                  <Checkbox
                    id={`topic-${topic}`}
                    checked={topics.includes(topic)}
                    onCheckedChange={() => handleTopicToggle(topic)}
                  />
                  <Label htmlFor={`topic-${topic}`} className="cursor-pointer text-sm">
                    {topic}
                  </Label>
                </div>
              ))}
            </div>
            {topics.length === 0 && (
              <p className="text-xs text-slate-500 mt-2">
                No topics selected - will use all {typedTopics.length} topics
              </p>
            )}
          </div>

          {/* Focus Areas */}
          <div>
            <Label className="text-base font-semibold mb-3 block">
              Focus Areas (Select or auto-select all)
            </Label>
            <div className="grid grid-cols-2 gap-3">
              {typedFocusAreas.map(area => (
                <div key={area} className="flex items-center space-x-2">
                  <Checkbox
                    id={`focus-${area}`}
                    checked={focusAreas.includes(area)}
                    onCheckedChange={() => handleFocusAreaToggle(area)}
                  />
                  <Label htmlFor={`focus-${area}`} className="cursor-pointer text-sm">
                    {area}
                  </Label>
                </div>
              ))}
            </div>
            {focusAreas.length === 0 && (
              <p className="text-xs text-slate-500 mt-2">
                No focus areas selected - will use all {typedFocusAreas.length} areas
              </p>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 justify-end">
          <Button variant="outline" onClick={() => {}}>
            Cancel
          </Button>
          <Button onClick={handleStart} className="bg-blue-600">
            Start Interview with {questionCount} Questions
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
