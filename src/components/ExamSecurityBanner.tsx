import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Camera, CameraOff, Lock, Shield, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';

interface ExamSecurityBannerProps {
  title?: string;
  showCamera?: boolean;
  cameraActive?: boolean;
  showViolationCount?: boolean;
  violationCount?: number;
}

/**
 * Security banner component to display exam security features and warnings
 * Shows camera status, security protections, and any violations
 */
export const ExamSecurityBanner = ({
  title = 'Exam Security Active',
  showCamera = true,
  cameraActive = false,
  showViolationCount = true,
  violationCount = 0
}: ExamSecurityBannerProps) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-4"
    >
      <Alert className="border-l-4 border-l-green-500 bg-green-50 dark:bg-green-950/20">
        <AlertDescription className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <Shield className="w-5 h-5 text-green-600 dark:text-green-400" />
            <span className="font-semibold text-green-900 dark:text-green-100">{title}</span>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {/* Camera Status */}
            {showCamera && (
              <Badge
                variant={cameraActive ? 'default' : 'secondary'}
                className="flex items-center gap-1"
              >
                {cameraActive ? (
                  <>
                    <Camera className="w-3 h-3" />
                    Camera Active
                  </>
                ) : (
                  <>
                    <CameraOff className="w-3 h-3" />
                    Camera Monitoring
                  </>
                )}
              </Badge>
            )}

            {/* Security Features */}
            <Badge variant="outline" className="flex items-center gap-1">
              <Lock className="w-3 h-3" />
              Protected Mode
            </Badge>

            {/* Violation Count */}
            {showViolationCount && (
              <motion.div
                key={violationCount}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 10 }}
              >
                <Badge
                  variant={violationCount > 0 ? "destructive" : "secondary"}
                  className={`flex items-center gap-1 ${violationCount > 0 ? 'animate-pulse' : ''} font-mono font-bold text-sm`}
                >
                  <AlertTriangle className="w-3 h-3" />
                  <span className="tabular-nums">{violationCount.toString().padStart(2, '0')}</span>
                  {violationCount === 0 ? ' Safe' : ` Violation${violationCount !== 1 ? 's' : ''}`}
                </Badge>
              </motion.div>
            )}
          </div>
        </AlertDescription>
      </Alert>

      {/* Protected Features List */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="mt-3"
      >
        <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900">
          <CardContent className="pt-3 pb-3 px-4">
            <div className="text-sm text-blue-900 dark:text-blue-100 space-y-1">
              <div className="font-semibold flex items-center gap-2">
                <Shield className="w-4 h-4" />
                Active Protections:
              </div>
              <ul className="text-xs space-y-1 ml-6">
                <li>✓ Screenshots Blocked (Print Screen)</li>
                <li>✓ Print Function Disabled</li>
                <li>✓ Screen Recording Prevented</li>
                <li>✓ Copy/Paste/Cut Blocked</li>
                <li>✓ Development Tools Unavailable</li>
                <li>✓ Page Refresh Disabled (Ctrl+R)</li>
                <li>✓ Right-Click Context Menu Disabled</li>
                <li>✓ Drag & Drop Disabled</li>
                {cameraActive && <li>✓ Video Feed Encrypted & Monitored</li>}
              </ul>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Violation Warning */}
      {violationCount > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3"
        >
          <Alert className="border-l-4 border-l-red-500 bg-red-50 dark:bg-red-950/20">
            <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400" />
            <AlertDescription className="text-red-900 dark:text-red-100">
              Security Warning: {violationCount} policy violation{violationCount !== 1 ? 's' : ''} detected.
              Repeated violations may result in exam termination.
            </AlertDescription>
          </Alert>
        </motion.div>
      )}
    </motion.div>
  );
};
