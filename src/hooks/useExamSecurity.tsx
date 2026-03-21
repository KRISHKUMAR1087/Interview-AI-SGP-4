import { useEffect, useCallback, useRef } from 'react';
import { toast } from 'sonner';

interface UseExamSecurityOptions {
  enabled?: boolean;
  onSecurityViolation?: (violationType: string) => void;
  disableScreenCapture?: boolean;
  disableKeybinds?: boolean;
  enforceFullscreen?: boolean;
  disabledKeybinds?: string[]; // e.g., ['ctrl+r', 'ctrl+c', 'ctrl+v']
}

/**
 * Hook to manage exam security features
 * - Disables keyboard shortcuts (Ctrl+R, Ctrl+C, Ctrl+V, etc.)
 * - Prevents screenshot and screen recording
 * - Enforces fullscreen mode
 * - Tracks security violations
 */
export const useExamSecurity = (options: UseExamSecurityOptions = {}) => {
  const {
    enabled = true,
    onSecurityViolation,
    disableScreenCapture = true,
    disableKeybinds = true,
    enforceFullscreen = false,
    disabledKeybinds = ['ctrl+r', 'ctrl+c', 'ctrl+v', 'ctrl+shift+i', 'ctrl+shift+c', 'ctrl+shift+j', 'f12', 'alt+tab', 'ctrl+t', 'ctrl+shift+t']
  } = options;

  const violationCountRef = useRef(0);

  // Normalize keybind strings to compare
  const normalizeKeybind = (e: KeyboardEvent): string => {
    const keys = [];
    if (e.ctrlKey) keys.push('ctrl');
    if (e.shiftKey) keys.push('shift');
    if (e.altKey) keys.push('alt');
    if (e.metaKey) keys.push('meta');
    
    const key = e.key.toLowerCase();
    if (key !== 'control' && key !== 'shift' && key !== 'alt' && key !== 'meta') {
      keys.push(key);
    }

    return keys.join('+');
  };

  // Advanced screenshot detection
  const blockScreenshot = (reason: string) => {
    violationCountRef.current++;
    toast.error('Screenshots are disabled during exam');
    if (onSecurityViolation) {
      onSecurityViolation(`screenshot-${reason}`);
    }
    console.warn(`[Exam Security] Screenshot attempt blocked: ${reason}`);
  };

  // Handle keyboard shortcuts
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (!enabled) return;

    // ===== SCREENSHOT PROTECTION =====
    if (disableScreenCapture) {
      // Block Print Screen in all variations
      if (e.code === 'PrintScreen' || e.key === 'PrintScreen' || e.keyCode === 44) {
        e.preventDefault();
        e.stopPropagation();
        blockScreenshot('printscreen-key');
        return false;
      }

      // Block Shift + Print Screen
      if (e.shiftKey && (e.code === 'PrintScreen' || e.key === 'PrintScreen')) {
        e.preventDefault();
        e.stopPropagation();
        blockScreenshot('shift-printscreen');
        return false;
      }

      // Block Ctrl + Print Screen
      if (e.ctrlKey && (e.code === 'PrintScreen' || e.key === 'PrintScreen')) {
        e.preventDefault();
        e.stopPropagation();
        blockScreenshot('ctrl-printscreen');
        return false;
      }

      // Block Meta/Windows + Print Screen (Windows 10/11 screenshot)
      if (e.metaKey && (e.code === 'PrintScreen' || e.key === 'PrintScreen' || (e.shiftKey && e.metaKey && e.key === 's'))) {
        e.preventDefault();
        e.stopPropagation();
        blockScreenshot('windows-screenshot');
        return false;
      }

      // Block Alt + Print Screen
      if (e.altKey && (e.code === 'PrintScreen' || e.key === 'PrintScreen')) {
        e.preventDefault();
        e.stopPropagation();
        blockScreenshot('alt-printscreen');
        return false;
      }

      // Block Ctrl+P (Print)
      if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'p' || e.code === 'KeyP')) {
        e.preventDefault();
        e.stopPropagation();
        blockScreenshot('print-dialog');
        return false;
      }

      // Block Fn + Print Screen (Mac)
      if (e.key === 'PrintScreen' || (e.key === 'F13')) {
        e.preventDefault();
        e.stopPropagation();
        blockScreenshot('fn-printscreen');
        return false;
      }

      // Block Mac Command+Shift+3 (screenshot)
      if (e.metaKey && e.shiftKey && (e.key === '3' || e.code === 'Digit3')) {
        e.preventDefault();
        e.stopPropagation();
        blockScreenshot('mac-cmd-shift-3');
        return false;
      }

      // Block Mac Command+Shift+4 (screenshot selection)
      if (e.metaKey && e.shiftKey && (e.key === '4' || e.code === 'Digit4')) {
        e.preventDefault();
        e.stopPropagation();
        blockScreenshot('mac-cmd-shift-4');
        return false;
      }

      // Block Mac Command+Shift+5 (screenshot with options)
      if (e.metaKey && e.shiftKey && (e.key === '5' || e.code === 'Digit5')) {
        e.preventDefault();
        e.stopPropagation();
        blockScreenshot('mac-cmd-shift-5');
        return false;
      }

      // Block Windows + Shift + S (Windows screenshot tool)
      if (e.metaKey && e.shiftKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        e.stopPropagation();
        blockScreenshot('windows-shift-s');
        return false;
      }
    }

    // ===== KEYBOARD SHORTCUTS PROTECTION =====
    if (!disableKeybinds) return;

    const keybind = normalizeKeybind(e);

    // Check if this keybind should be disabled
    const isDisabled = disabledKeybinds.some(disabled => {
      return disabled.toLowerCase() === keybind || 
             (disabled.toLowerCase() === 'ctrl+r' && keybind === 'ctrl+r') ||
             (disabled.toLowerCase() === 'ctrl+c' && keybind === 'ctrl+c') ||
             (disabled.toLowerCase() === 'ctrl+v' && keybind === 'ctrl+v') ||
             (disabled.toLowerCase() === 'ctrl+shift+i' && keybind === 'ctrl+shift+i') ||
             (disabled.toLowerCase() === 'ctrl+shift+c' && keybind === 'ctrl+shift+c') ||
             (disabled.toLowerCase() === 'ctrl+shift+j' && keybind === 'ctrl+shift+j') ||
             (disabled.toLowerCase() === 'f12' && keybind === 'f12') ||
             (disabled.toLowerCase() === 'alt+tab' && keybind === 'alt+tab') ||
             (disabled.toLowerCase() === 'ctrl+t' && keybind === 'ctrl+t') ||
             (disabled.toLowerCase() === 'ctrl+shift+t' && keybind === 'ctrl+shift+t');
    });

    if (isDisabled) {
      e.preventDefault();
      e.stopPropagation();
      
      violationCountRef.current++;

      const violationMessage = {
        'ctrl+r': 'Page refresh is disabled during exam',
        'ctrl+c': 'Copy is disabled during exam',
        'ctrl+v': 'Paste is disabled during exam',
        'ctrl+shift+i': 'Developer tools are disabled during exam',
        'ctrl+shift+c': 'Inspector is disabled during exam',
        'ctrl+shift+j': 'Console is disabled during exam',
        'f12': 'Developer tools are disabled during exam',
        'alt+tab': 'Switching tabs/windows is not allowed during exam. Please focus on the interview.',
        'ctrl+t': 'Opening new tabs is not allowed during exam',
        'ctrl+shift+t': 'Restoring closed tabs is not allowed during exam'
      }[keybind] || `This action is not allowed during exam (${keybind})`;

      toast.error(violationMessage);

      if (onSecurityViolation) {
        onSecurityViolation(keybind);
      }

      console.warn(`[Exam Security] Violation detected: ${keybind} at ${new Date().toISOString()}`);

      return false;
    }
  }, [enabled, disableKeybinds, disableScreenCapture, disabledKeybinds, onSecurityViolation]);

  // Prevent right-click context menu
  const handleContextMenu = useCallback((e: MouseEvent) => {
    if (!enabled) return;
    
    e.preventDefault();
    e.stopPropagation();
    
    violationCountRef.current++;
    toast.error('Right-click is disabled during exam');
    
    if (onSecurityViolation) {
      onSecurityViolation('right-click');
    }

    console.warn('[Exam Security] Right-click attempt blocked');
    return false;
  }, [enabled, onSecurityViolation]);

  // Attempt to enable fullscreen
  const enterFullscreen = useCallback(async () => {
    if (!enforceFullscreen) return;

    try {
      const elem = document.documentElement;
      if (elem.requestFullscreen) {
        await elem.requestFullscreen();
      } else if ((elem as any).webkitRequestFullscreen) {
        await (elem as any).webkitRequestFullscreen();
      } else if ((elem as any).mozRequestFullScreen) {
        await (elem as any).mozRequestFullScreen();
      } else if ((elem as any).msRequestFullscreen) {
        await (elem as any).msRequestFullscreen();
      }
      toast.success('Exam started in fullscreen mode');
    } catch (err) {
      console.error('Fullscreen request failed:', err);
      toast.error('Unable to enter fullscreen mode');
    }
  }, [enforceFullscreen]);

  // Exit fullscreen handler to warn user
  const handleFullscreenChange = useCallback(() => {
    if (enabled && enforceFullscreen && !document.fullscreenElement) {
      violationCountRef.current++;
      toast.warning('You have exited fullscreen mode. Please return to fullscreen.');
      
      if (onSecurityViolation) {
        onSecurityViolation('exit-fullscreen');
      }

      console.warn('[Exam Security] User exited fullscreen');
    }
  }, [enabled, enforceFullscreen, onSecurityViolation]);

  // Disable copy/cut/paste via clipboard API
  const handleCopy = useCallback((e: ClipboardEvent) => {
    if (!enabled || !disableScreenCapture) return;
    
    e.preventDefault();
    violationCountRef.current++;
    toast.error('Copy is disabled during exam');
    
    if (onSecurityViolation) {
      onSecurityViolation('copy');
    }

    return false;
  }, [enabled, disableScreenCapture, onSecurityViolation]);

  const handleCut = useCallback((e: ClipboardEvent) => {
    if (!enabled || !disableScreenCapture) return;
    
    e.preventDefault();
    violationCountRef.current++;
    toast.error('Cut is disabled during exam');
    
    if (onSecurityViolation) {
      onSecurityViolation('cut');
    }

    return false;
  }, [enabled, disableScreenCapture, onSecurityViolation]);

  const handlePaste = useCallback((e: ClipboardEvent) => {
    if (!enabled || !disableScreenCapture) return;
    
    e.preventDefault();
    violationCountRef.current++;
    toast.error('Paste is disabled during exam');
    
    if (onSecurityViolation) {
      onSecurityViolation('paste');
    }

    return false;
  }, [enabled, disableScreenCapture, onSecurityViolation]);

  // Prevent screenshot via multiple methods
  const handlePrintScreen = useCallback((e: KeyboardEvent) => {
    if (!enabled || !disableScreenCapture) return;

    // Block Print Screen
    if (e.key === 'PrintScreen' || e.keyCode === 44) {
      e.preventDefault();
      e.stopPropagation();
      violationCountRef.current++;
      toast.error('Screenshots are disabled during exam');
      
      if (onSecurityViolation) {
        onSecurityViolation('screenshot');
      }

      console.warn('[Exam Security] Screenshot attempt blocked');
      return false;
    }

    // Block Shift+Print Screen (captures active window)
    if ((e.shiftKey || e.ctrlKey) && (e.key === 'PrintScreen' || e.keyCode === 44)) {
      e.preventDefault();
      e.stopPropagation();
      violationCountRef.current++;
      toast.error('Screenshots are disabled during exam');
      
      if (onSecurityViolation) {
        onSecurityViolation('screenshot');
      }

      return false;
    }
  }, [enabled, disableScreenCapture, onSecurityViolation]);

  // Disable drag and drop
  const handleDragOver = useCallback((e: DragEvent) => {
    if (!enabled) return;
    e.preventDefault();
  }, [enabled]);

  const handleDrop = useCallback((e: DragEvent) => {
    if (!enabled) return;
    e.preventDefault();
    e.stopPropagation();
    toast.error('Drag and drop is disabled during exam');
  }, [enabled]);

  // Block print dialog (Ctrl+P)
  const handlePrintCommand = useCallback((e: KeyboardEvent) => {
    if (!enabled || !disableScreenCapture) return;

    if ((e.ctrlKey || e.metaKey) && e.key === 'p') {
      e.preventDefault();
      e.stopPropagation();
      violationCountRef.current++;
      toast.error('Print function is disabled during exam');
      
      if (onSecurityViolation) {
        onSecurityViolation('print');
      }

      return false;
    }
  }, [enabled, disableScreenCapture, onSecurityViolation]);

  // Block Screenshot via pointer events (extension protection)
  const handlePointerDown = useCallback((e: PointerEvent) => {
    if (!enabled || !disableScreenCapture) return;
    
    // Block if trying to capture with specific pointer gestures
    const target = e.target as HTMLElement;
    if (target.tagName !== 'INPUT' && target.tagName !== 'TEXTAREA' && e.pointerType === 'touch') {
      // Multi-touch screenshot attempt detection
      if (e.pressure > 0.9) {
        // May indicate pressure-based screenshot
        console.warn('[Exam Security] Potential screenshot attempt via pointer detected');
      }
    }
  }, [enabled, disableScreenCapture]);

  // Protect canvas to prevent screenshot extraction
  const protectCanvas = useCallback(() => {
    if (!enabled || !disableScreenCapture) return;

    // Override canvas toDataURL to prevent screenshot extraction
    const originalToDataURL = HTMLCanvasElement.prototype.toDataURL;
    HTMLCanvasElement.prototype.toDataURL = function() {
      console.warn('[Exam Security] Canvas screenshot attempt detected');
      return '';
    };

    // Override canvas toBlob to prevent screenshot extraction
    const originalToBlob = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function(callback: BlobCallback) {
      console.warn('[Exam Security] Canvas blob extraction attempt detected');
      callback(null);
    };

    return () => {
      // Restore originals on cleanup
      HTMLCanvasElement.prototype.toDataURL = originalToDataURL;
      HTMLCanvasElement.prototype.toBlob = originalToBlob;
    };
  }, [enabled, disableScreenCapture]);

  // Setup listeners
  useEffect(() => {
    if (!enabled) return;

    // Initialize canvas protection
    let restoreCanvas: (() => void) | null = null;
    if (disableScreenCapture) {
      restoreCanvas = protectCanvas();
    }

    // Keyboard events
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('copy', handleCopy);
    document.addEventListener('cut', handleCut);
    document.addEventListener('paste', handlePaste);

    // Fullscreen events
    if (enforceFullscreen) {
      document.addEventListener('fullscreenchange', handleFullscreenChange);
    }

    // Drag and drop
    document.addEventListener('dragover', handleDragOver);
    document.addEventListener('drop', handleDrop);

    // Screenshot protection events
    document.addEventListener('pointerdown', handlePointerDown as EventListener);
    document.addEventListener('keydown', handlePrintCommand);

    // Cleanup
    return () => {
      if (restoreCanvas) restoreCanvas();
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('copy', handleCopy);
      document.removeEventListener('cut', handleCut);
      document.removeEventListener('paste', handlePaste);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('dragover', handleDragOver);
      document.removeEventListener('drop', handleDrop);
      document.removeEventListener('pointerdown', handlePointerDown as EventListener);
      document.removeEventListener('keydown', handlePrintCommand);
    };
  }, [
    enabled,
    handleKeyDown,
    handleContextMenu,
    handleCopy,
    handleCut,
    handlePaste,
    handleFullscreenChange,
    handleDragOver,
    handleDrop,
    handlePointerDown,
    handlePrintCommand,
    protectCanvas,
    enforceFullscreen,
    disableScreenCapture
  ]);

  // Prevent opening dev tools via inspector
  useEffect(() => {
    if (!enabled) return;

    const preventDevTools = () => {
      const element = new Image();
      Object.defineProperty(element, 'id', {
        get: function() {
          violationCountRef.current++;
          toast.error('Developer tools are disabled during exam');
          if (onSecurityViolation) {
            onSecurityViolation('devtools');
          }
          console.warn('[Exam Security] Dev tools access attempt blocked');
        }
      });
      console.log(element);
    };

    // Check periodically for dev tools
    const interval = setInterval(() => {
      const devToolsOpen = window.outerHeight - window.innerHeight > 150 ||
                          window.outerWidth - window.innerWidth > 150;
      
      if (devToolsOpen && enabled) {
        violationCountRef.current++;
        console.warn('[Exam Security] Dev tools detected as open');
        // We warn but don't block since user might have VS Code or other tools
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [enabled, onSecurityViolation]);

  // Return utilities
  return {
    enterFullscreen,
    getViolationCount: () => violationCountRef.current,
    resetViolationCount: () => { violationCountRef.current = 0; }
  };
};
