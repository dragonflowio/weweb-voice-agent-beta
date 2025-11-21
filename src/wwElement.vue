<template>
  <div class="ww-element-voice-agent-beta">
    <div class="voice-agent-container" :style="containerStyle">
      <div class="voice-agent-content">
        <!-- Microphone Icon -->
        <div class="microphone-wrapper">
          <svg
            :width="iconSize"
            :height="iconSize"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            :style="iconStyle"
            class="microphone-icon"
            :class="{
              'listening': micEnabled && !agentSpeaking,
              'speaking': agentSpeaking,
              'inactive': !micEnabled && !agentSpeaking,
              'auto-send-countdown': isSilenceCountdownActive && showAutoSendAnimation
            }"
          >
            <!-- Clean microphone icon design -->
            <g>
              <!-- Microphone capsule -->
              <rect
                x="9"
                y="3"
                width="6"
                height="10"
                rx="3"
                :fill="currentIconColor"
              />
              <!-- Microphone stand arc -->
              <path
                d="M 7 13 Q 7 16, 12 16 Q 17 16, 17 13"
                stroke-width="1.5"
                :stroke="currentIconColor"
                fill="none"
              />
              <!-- Microphone stand -->
              <line
                x1="12"
                y1="16"
                x2="12"
                y2="20"
                stroke-width="1.5"
                :stroke="currentIconColor"
              />
              <!-- Stand base -->
              <line
                x1="9"
                y1="20"
                x2="15"
                y2="20"
                stroke-width="1.5"
                :stroke="currentIconColor"
              />
            </g>
          </svg>
        </div>
        
        <!-- State Text -->
        <div class="state-text" :style="textStyle">
          <span v-if="!startConversation || (!micEnabled && !agentSpeaking)">
            {{ inactiveStateText }}
          </span>
          <span v-else-if="agentSpeaking">
            {{ speakingStateText }}
          </span>
          <span v-else-if="micEnabled">
            {{ listeningStateText }}
          </span>
        </div>
      </div>
    </div>
    
    <!-- Hidden audio element for playback -->
    <audio ref="audioPlayer" @ended="onAudioEnded" @error="onAudioError"></audio>
  </div>
</template>

<script>
import { ref, computed, watch, onBeforeUnmount } from 'vue';

export default {
  name: "WwElementVoiceAgentBeta",
  props: {
    uid: { type: String, required: true },
    content: { type: Object, required: true },
    /* wwEditor:start */
    wwEditorState: { type: Object, required: true },
    /* wwEditor:end */
  },
  emits: ['trigger-event'],
  setup(props, { emit }) {
    /* wwEditor:start */
    const isEditing = computed(() => {
      return props.wwEditorState?.isEditing || false;
    });
    /* wwEditor:end */

    // Get front window and document
    const wwLib = window.wwLib;
    const frontWindow = wwLib?.getFrontWindow?.() || window;
    const frontDocument = wwLib?.getFrontDocument?.() || document;

    // Internal state
    const audioPlayer = ref(null);
    const mediaRecorder = ref(null);
    const audioStream = ref(null);
    const audioChunks = ref([]);
    const isRecording = ref(false);
    const silenceTimer = ref(null);
    const isSilenceCountdownActive = ref(false);
    const currentConversationId = ref('');
    const isProcessing = ref(false);

    // Internal variables for NoCode users
    const micEnabledFallback = ref(false);
    const agentSpeakingFallback = ref(false);
    const startConversationFallback = ref(false);
    
    const micEnabledVar = wwLib?.wwVariable?.useComponentVariable?.({
      uid: props.uid,
      name: 'micEnabled',
      type: 'boolean',
      defaultValue: false,
    });
    
    const agentSpeakingVar = wwLib?.wwVariable?.useComponentVariable?.({
      uid: props.uid,
      name: 'agentSpeaking',
      type: 'boolean',
      defaultValue: false,
    });

    const startConversationVar = wwLib?.wwVariable?.useComponentVariable?.({
      uid: props.uid,
      name: 'startConversation',
      type: 'boolean',
      defaultValue: false,
    });

    const micEnabled = micEnabledVar?.value || micEnabledFallback;
    const setMicEnabled = micEnabledVar?.setValue || ((value) => { micEnabledFallback.value = value; });
    
    const agentSpeaking = agentSpeakingVar?.value || agentSpeakingFallback;
    const setAgentSpeaking = agentSpeakingVar?.setValue || ((value) => { agentSpeakingFallback.value = value; });

    const startConversationInternal = startConversationVar?.value || startConversationFallback;
    const setStartConversation = startConversationVar?.setValue || ((value) => { startConversationFallback.value = value; });

    // Computed properties - use internal variable (synced from prop via watcher)
    const startConversation = computed(() => {
      return startConversationInternal.value;
    });

    const xanoEndpoint = computed(() => {
      return props.content?.xanoEndpoint || '';
    });

    const silenceDuration = computed(() => {
      return props.content?.silenceDuration || 1000;
    });

    const showAutoSendAnimation = computed(() => {
      return props.content?.showAutoSendAnimation !== false;
    });

    const conversationId = computed(() => {
      return props.content?.conversationId || '';
    });

    const currentIconColor = computed(() => {
      if (agentSpeaking.value) {
        return props.content?.speakingColor || '#FF9500';
      } else if (micEnabled.value) {
        return props.content?.listeningColor || '#34C759';
      }
      return props.content?.inactiveColor || '#8E8E93';
    });

    const iconSize = computed(() => {
      return props.content?.iconSize || '48px';
    });

    const containerStyle = computed(() => ({
      width: '100%',
      minHeight: '1px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'column',
      gap: '12px',
      padding: '20px',
    }));

    const iconStyle = computed(() => ({
      transition: 'all 0.3s ease',
      '--auto-send-glow-color': `${props.content?.listeningColor || '#34C759'}60`,
      '--silence-duration': `${silenceDuration.value}ms`,
      filter: micEnabled.value && !agentSpeaking.value 
        ? `drop-shadow(0 0 8px ${props.content?.listeningColor || '#34C759'}40)`
        : agentSpeaking.value
        ? `drop-shadow(0 0 8px ${props.content?.speakingColor || '#FF9500'}40)`
        : 'none',
    }));

    const textStyle = computed(() => ({
      color: props.content?.textColor || '#000000',
      fontSize: props.content?.fontSize || '14px',
      fontWeight: '500',
      margin: 0,
      padding: 0,
      textAlign: 'center',
    }));

    // State text labels (configurable)
    const inactiveStateText = computed(() => {
      return props.content?.inactiveText || 'Inactive';
    });

    const speakingStateText = computed(() => {
      return props.content?.speakingText || 'Speaking...';
    });

    const listeningStateText = computed(() => {
      return props.content?.listeningText || 'Listening...';
    });

    // Audio context for silence detection
    let audioContext = null;
    let analyser = null;
    let microphone = null;
    let dataArray = null;

    // Initialize microphone and silence detection
    const initializeMicrophone = async () => {
      try {
        // Request microphone access
        const stream = await frontWindow.navigator.mediaDevices.getUserMedia({ 
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true
          } 
        });
        
        audioStream.value = stream;

        // Set up audio context for silence detection
        audioContext = new (frontWindow.AudioContext || frontWindow.webkitAudioContext)();
        analyser = audioContext.createAnalyser();
        microphone = audioContext.createMediaStreamSource(stream);
        microphone.connect(analyser);
        
        analyser.fftSize = 256;
        const bufferLength = analyser.frequencyBinCount;
        dataArray = new Uint8Array(bufferLength);

        // Set up MediaRecorder
        const mimeType = MediaRecorder.isTypeSupported('audio/webm') 
          ? 'audio/webm' 
          : MediaRecorder.isTypeSupported('audio/mp4')
          ? 'audio/mp4'
          : 'audio/webm'; // fallback

        mediaRecorder.value = new MediaRecorder(stream, { mimeType });

        mediaRecorder.value.ondataavailable = (event) => {
          if (event.data && event.data.size > 0) {
            audioChunks.value.push(event.data);
            console.log(`Audio chunk received: ${event.data.size} bytes, total chunks: ${audioChunks.value.length}`);
          }
        };

        mediaRecorder.value.onstop = () => {
          console.log('MediaRecorder stopped, processing recording...');
          // Ensure state is synchronized
          isRecording.value = false;
          // Process recording asynchronously
          handleRecordingComplete();
        };

        mediaRecorder.value.onerror = (event) => {
          console.error('MediaRecorder error:', event.error);
          isRecording.value = false;
          emitError('Recording error', event.error);
        };

        return true;
      } catch (error) {
        console.error('Error initializing microphone:', error);
        emitError('Failed to access microphone', error);
        return false;
      }
    };

    // Start recording with proper state management
    const startRecording = async () => {
      // Guard against invalid state
      if (!mediaRecorder.value) {
        console.warn('MediaRecorder not initialized');
        return;
      }

      // Don't start if already processing or recording
      if (isProcessing.value) {
        console.warn('Already processing, cannot start recording');
        return;
      }

      // Check if already recording
      if (isRecording.value || mediaRecorder.value.state === 'recording') {
        console.warn('MediaRecorder is already recording, skipping start');
        return;
      }

      // Wait for MediaRecorder to be in inactive state
      if (mediaRecorder.value.state !== 'inactive') {
        console.log(`MediaRecorder is in '${mediaRecorder.value.state}' state, waiting for inactive...`);
        const isReady = await waitForMediaRecorderReady();
        if (!isReady) {
          console.error('MediaRecorder did not become ready');
          return;
        }
      }

      // Double-check state before starting
      if (mediaRecorder.value.state !== 'inactive' || isRecording.value || isProcessing.value) {
        console.warn('MediaRecorder not ready after wait, skipping start');
        return;
      }

      // Clear any previous audio chunks
      audioChunks.value = [];
      isRecording.value = true;
      setMicEnabled(true);
      
      try {
        mediaRecorder.value.start(100); // Collect data every 100ms
        
        // Start silence detection
        startSilenceDetection();
        
        emit('trigger-event', {
          name: 'user-speaking',
          event: {},
        });
      } catch (error) {
        console.error('Error starting MediaRecorder:', error);
        // Reset state on error
        isRecording.value = false;
        setMicEnabled(false);
        emitError('Failed to start recording', error);
      }
    };

    // Stop recording
    const stopRecording = () => {
      if (!mediaRecorder.value) return;
      
      // If not recording, nothing to stop
      if (!isRecording.value && mediaRecorder.value.state !== 'recording') {
        return;
      }

      // Clear silence timer first
      clearSilenceTimer();
      
      // Stop MediaRecorder if it's actually recording
      try {
        if (mediaRecorder.value.state === 'recording') {
          // Set state before stopping to prevent race conditions
          isRecording.value = false;
          mediaRecorder.value.stop();
        } else {
          // If state says recording but MediaRecorder doesn't, sync state
          isRecording.value = false;
        }
      } catch (error) {
        console.error('Error stopping MediaRecorder:', error);
        // Reset state on error
        isRecording.value = false;
      }
    };

    // Silence detection using Web Audio API
    const startSilenceDetection = () => {
      if (!analyser || !dataArray) return;

      const checkSilence = () => {
        if (!isRecording.value || !analyser) return;

        analyser.getByteFrequencyData(dataArray);
        
        // Calculate average volume
        const sum = dataArray.reduce((a, b) => a + b, 0);
        const average = sum / dataArray.length;
        
        // Threshold for silence (adjust as needed)
        const silenceThreshold = 5;

        if (average < silenceThreshold) {
          // Silent - start/update timer
          if (!silenceTimer.value) {
            isSilenceCountdownActive.value = true;
            silenceTimer.value = setTimeout(() => {
              if (isRecording.value) {
                isSilenceCountdownActive.value = false;
                stopRecording();
                emit('trigger-event', {
                  name: 'user-finished',
                  event: {},
                });
              }
            }, silenceDuration.value);
          }
        } else {
          // Not silent - clear timer
          isSilenceCountdownActive.value = false;
          clearSilenceTimer();
        }

        // Continue checking
        if (isRecording.value) {
          requestAnimationFrame(checkSilence);
        }
      };

      requestAnimationFrame(checkSilence);
    };

    // Clear silence timer
    const clearSilenceTimer = () => {
      if (silenceTimer.value) {
        clearTimeout(silenceTimer.value);
        silenceTimer.value = null;
      }
      isSilenceCountdownActive.value = false;
    };

    // Wait for MediaRecorder to be ready (in inactive state)
    const waitForMediaRecorderReady = (maxAttempts = 10, delay = 50) => {
      return new Promise((resolve) => {
        let attempts = 0;
        const checkReady = () => {
          if (!mediaRecorder.value) {
            resolve(false);
            return;
          }
          
          if (mediaRecorder.value.state === 'inactive' && !isRecording.value) {
            resolve(true);
            return;
          }
          
          attempts++;
          if (attempts >= maxAttempts) {
            console.warn('MediaRecorder did not become ready in time');
            resolve(false);
            return;
          }
          
          setTimeout(checkReady, delay);
        };
        
        checkReady();
      });
    };

    // Handle recording complete
    const handleRecordingComplete = async () => {
      // Ensure recording state is cleared
      isRecording.value = false;
      
      // Prevent multiple simultaneous calls
      if (isProcessing.value) {
        console.warn('Recording completion already being processed');
        // Still need to handle the audio chunks if this was a duplicate call
        if (audioChunks.value.length > 0) {
          console.log('Processing audio chunks from duplicate call');
        } else {
          return;
        }
      }

      // Wait a moment to ensure MediaRecorder is fully in inactive state
      await new Promise(resolve => setTimeout(resolve, 50));

      if (audioChunks.value.length === 0) {
        // No audio recorded, restart listening after ensuring MediaRecorder is ready
        setMicEnabled(true);
        isProcessing.value = false;
        
        // Wait for MediaRecorder to be ready before restarting
        setTimeout(async () => {
          if (!isProcessing.value && !isRecording.value && startConversation.value && mediaRecorder.value) {
            await startRecording();
          }
        }, 200);
        return;
      }

      isProcessing.value = true;
      setMicEnabled(false);

      // Store chunks and clear for next recording
      const chunksToProcess = [...audioChunks.value];
      audioChunks.value = [];

      try {
        // Create audio blob
        const audioBlob = new Blob(chunksToProcess, { 
          type: mediaRecorder.value?.mimeType || 'audio/webm' 
        });

        // Validate blob has content
        if (audioBlob.size === 0) {
          console.warn('Audio blob is empty');
          isProcessing.value = false;
          setMicEnabled(true);
          setTimeout(async () => {
            if (!isProcessing.value && !isRecording.value && startConversation.value && mediaRecorder.value) {
              await startRecording();
            }
          }, 200);
          return;
        }

        // Convert to File
        const audioFile = new File([audioBlob], 'recording.webm', { 
          type: audioBlob.type 
        });

        console.log(`Sending audio to API: ${audioFile.size} bytes, type: ${audioFile.type}`);

        // Send to Xano endpoint
        await sendAudioToXano(audioFile);
      } catch (error) {
        console.error('Error processing recording:', error);
        emitError('Failed to process recording', error);
        isProcessing.value = false;
        // Try to restart listening after a delay
        setMicEnabled(true);
        setTimeout(async () => {
          if (!isProcessing.value && !isRecording.value && startConversation.value && mediaRecorder.value) {
            await startRecording();
          }
        }, 200);
      }
    };

    // Send audio to Xano endpoint
    const sendAudioToXano = async (audioFile) => {
      try {
        if (!xanoEndpoint.value) {
          throw new Error('Xano endpoint is not configured');
        }

        console.log(`Preparing to send audio: ${audioFile.size} bytes, type: ${audioFile.type}`);
        
        const formData = new FormData();
        formData.append('file', audioFile);
        
        if (currentConversationId.value) {
          formData.append('conversation_id', currentConversationId.value);
          console.log(`Including conversation_id: ${currentConversationId.value}`);
        }

        console.log(`Sending POST request to: ${xanoEndpoint.value}`);
        
        const response = await fetch(xanoEndpoint.value, {
          method: 'POST',
          body: formData,
        });

        console.log(`Response status: ${response.status} ${response.statusText}`);

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        
        // Update conversation ID if provided
        if (data.conversation_id) {
          currentConversationId.value = data.conversation_id;
        }

        // Play audio response
        if (data.audio_base64) {
          await playAudioFromBase64(data.audio_base64);
        } else {
          console.warn('No audio_base64 in response');
          isProcessing.value = false;
          setMicEnabled(true);
          setTimeout(async () => {
            if (!isProcessing.value && !isRecording.value && startConversation.value && mediaRecorder.value) {
              await startRecording();
            }
          }, 200);
        }
      } catch (error) {
        console.error('Error sending audio to Xano:', error);
        emitError('Failed to send audio to API', error);
        isProcessing.value = false;
        setMicEnabled(true);
        setTimeout(async () => {
          if (!isProcessing.value && !isRecording.value && startConversation.value && mediaRecorder.value) {
            await startRecording();
          }
        }, 200);
      }
    };

    // Get initial message from Xano
    const getInitialMessage = async () => {
      try {
        const payload = {};
        
        if (conversationId.value) {
          payload.conversation_id = conversationId.value;
          currentConversationId.value = conversationId.value;
        }

        const response = await fetch(xanoEndpoint.value, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        
        // Update conversation ID if provided
        if (data.conversation_id) {
          currentConversationId.value = data.conversation_id;
        }

        // Play audio response
        if (data.audio_base64) {
          await playAudioFromBase64(data.audio_base64);
        } else {
          // No initial message, start listening after a delay
          setMicEnabled(true);
          setTimeout(async () => {
            if (!isProcessing.value && !isRecording.value && startConversation.value && mediaRecorder.value) {
              await startRecording();
            }
          }, 200);
        }
      } catch (error) {
        console.error('Error getting initial message:', error);
        emitError('Failed to get initial message', error);
        // Try to start listening anyway after a delay
        setMicEnabled(true);
        setTimeout(async () => {
          if (!isProcessing.value && !isRecording.value && startConversation.value && mediaRecorder.value) {
            await startRecording();
          }
        }, 200);
      }
    };

    // Play audio from base64
    const playAudioFromBase64 = (base64Audio) => {
      return new Promise((resolve, reject) => {
        try {
          // Convert base64 to blob
          const audioData = base64Audio.includes(',') 
            ? base64Audio.split(',')[1] 
            : base64Audio;
          
          const binaryString = frontWindow.atob(audioData);
          const bytes = new Uint8Array(binaryString.length);
          
          for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
          }
          
          const audioBlob = new Blob([bytes], { type: 'audio/mpeg' });
          const audioUrl = URL.createObjectURL(audioBlob);

          if (audioPlayer.value) {
            audioPlayer.value.src = audioUrl;
            setAgentSpeaking(true);
            setMicEnabled(false);
            
            emit('trigger-event', {
              name: 'agent-speaking',
              event: {},
            });

            audioPlayer.value.onended = () => {
              URL.revokeObjectURL(audioUrl);
              onAudioEnded();
              resolve();
            };

            audioPlayer.value.onerror = (error) => {
              URL.revokeObjectURL(audioUrl);
              onAudioError(error);
              reject(error);
            };

            audioPlayer.value.play().catch((error) => {
              console.error('Error playing audio:', error);
              URL.revokeObjectURL(audioUrl);
              reject(error);
            });
          } else {
            reject(new Error('Audio player not available'));
          }
        } catch (error) {
          console.error('Error processing base64 audio:', error);
          reject(error);
        }
      });
    };

    // Audio playback ended
    const onAudioEnded = () => {
      setAgentSpeaking(false);
      setMicEnabled(true);
      isProcessing.value = false;

      emit('trigger-event', {
        name: 'agent-finished',
        event: {},
      });

      // Start listening for next user input after a delay to ensure state is ready
      if (startConversation.value) {
        setTimeout(async () => {
          if (startConversation.value && !isProcessing.value && !isRecording.value && mediaRecorder.value) {
            await startRecording();
          }
        }, 200);
      }
    };

    // Audio playback error
    const onAudioError = (error) => {
      console.error('Audio playback error:', error);
      setAgentSpeaking(false);
      setMicEnabled(true);
      isProcessing.value = false;
      emitError('Audio playback failed', error);
      
      // Try to start listening again after ensuring state is ready
      if (startConversation.value) {
        setTimeout(async () => {
          if (startConversation.value && !isProcessing.value && !isRecording.value && mediaRecorder.value) {
            await startRecording();
          }
        }, 200);
      }
    };

    // Emit error event
    const emitError = (message, error) => {
      emit('trigger-event', {
        name: 'error',
        event: {
          message,
          error: error?.message || String(error),
        },
      });
    };

    // Cleanup function
    const cleanup = () => {
      // Stop recording
      if (mediaRecorder.value && isRecording.value) {
        mediaRecorder.value.stop();
      }

      // Stop audio stream
      if (audioStream.value) {
        audioStream.value.getTracks().forEach(track => track.stop());
        audioStream.value = null;
      }

      // Close audio context
      if (audioContext) {
        audioContext.close().catch(() => {});
        audioContext = null;
        analyser = null;
        microphone = null;
        dataArray = null;
      }

      // Clear timers
      clearSilenceTimer();

      // Reset state
      setMicEnabled(false);
      setAgentSpeaking(false);
      isRecording.value = false;
      isProcessing.value = false;
      isSilenceCountdownActive.value = false;
      audioChunks.value = [];
    };

    // Start conversation
    const startConversationFlow = async () => {
      if (!xanoEndpoint.value) {
        emitError('Xano endpoint is not configured', new Error('Missing endpoint'));
        return;
      }

      cleanup();

      // Initialize microphone
      const micInitialized = await initializeMicrophone();
      if (!micInitialized) {
        return;
      }

      // Get initial message from Xano
      await getInitialMessage();

      emit('trigger-event', {
        name: 'conversation-started',
        event: {
          conversationId: currentConversationId.value,
        },
      });
    };

    // Stop conversation
    const stopConversationFlow = () => {
      cleanup();

      emit('trigger-event', {
        name: 'conversation-stopped',
        event: {},
      });
    };

    // Sync prop changes to internal variable
    watch(() => props.content?.startConversation, (newValue) => {
      if (newValue !== undefined) {
        setStartConversation(newValue);
      }
    }, { immediate: true });

    // Watch for startConversation changes (reacts to both prop and internal variable)
    watch(startConversation, (newValue, oldValue) => {
      // Only trigger if value actually changed to avoid unnecessary restarts
      if (newValue !== oldValue) {
        if (newValue) {
          startConversationFlow();
        } else {
          stopConversationFlow();
        }
      }
    });

    // Watch for endpoint changes (restart if conversation is active)
    watch(xanoEndpoint, (newValue, oldValue) => {
      if (newValue && newValue !== oldValue && startConversation.value) {
        stopConversationFlow();
        setTimeout(() => {
          if (startConversation.value) {
            startConversationFlow();
          }
        }, 100);
      }
    });

    // Watch for conversationId changes
    watch(conversationId, (newValue) => {
      if (newValue && newValue !== currentConversationId.value) {
        currentConversationId.value = newValue;
      }
    });

    // Watch for showAutoSendAnimation changes to ensure reactivity
    watch(showAutoSendAnimation, () => {
      // This watcher ensures the component reacts to editor changes
      // The actual animation logic is handled in the template via computed properties
    });

    // Cleanup on unmount
    onBeforeUnmount(() => {
      cleanup();
    });

    return {
      audioPlayer,
      micEnabled,
      agentSpeaking,
      startConversation,
      isSilenceCountdownActive,
      showAutoSendAnimation,
      currentIconColor,
      iconSize,
      containerStyle,
      iconStyle,
      textStyle,
      inactiveStateText,
      speakingStateText,
      listeningStateText,
      onAudioEnded,
      onAudioError,
      /* wwEditor:start */
      isEditing,
      /* wwEditor:end */
    };
  },
};
</script>

<style scoped>
.ww-element-voice-agent-beta {
  width: 100%;
  display: block;
  position: relative;
  box-sizing: border-box;
}

.voice-agent-container {
  width: 100%;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
}

.voice-agent-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.microphone-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
}

.microphone-icon {
  transition: all 0.3s ease;
  cursor: pointer;
}

.microphone-icon.listening {
  animation: pulse 1.5s ease-in-out infinite;
}

.microphone-icon.speaking {
  animation: pulse 1s ease-in-out infinite;
}

.microphone-icon.inactive {
  opacity: 0.6;
}

.microphone-icon.auto-send-countdown {
  will-change: transform, opacity, filter;
  animation: autoSendGlow var(--silence-duration, 1000ms) ease-in-out infinite;
}

@keyframes autoSendGlow {
  0%, 100% {
    transform: scale(1);
    opacity: 1;
    filter: drop-shadow(0 0 12px var(--auto-send-glow-color, #34C75960)) brightness(1);
  }
  50% {
    transform: scale(1.05);
    opacity: 0.7;
    filter: drop-shadow(0 0 20px var(--auto-send-glow-color, #34C75980)) brightness(1.1);
  }
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.1);
    opacity: 0.8;
  }
}

.state-text {
  text-align: center;
  font-weight: 500;
  user-select: none;
}

.state-text span {
  display: inline-block;
  transition: opacity 0.3s ease;
}
</style>