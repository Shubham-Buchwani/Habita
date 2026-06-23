import { useTranslation } from 'react-i18next';
import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, TextInput, FlatList, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, spacing, typography, borderRadius } from '@societyos/ui-tokens';
import { ChevronDown, Send, Sparkles, Bot } from 'lucide-react-native';
import Animated, { FadeInUp, FadeInDown } from 'react-native-reanimated';
import { useChat } from '../../../hooks/useChat';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  role?: string;
}

export default function AssistantScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { id: 'initial', text: 'Hi there! I am your Habita AI Assistant. How can I help you today?', isUser: false }
  ]);
  const flatListRef = useRef<FlatList>(null);
  
  const chatMutation = useChat();

  const handleSend = () => {
    if (!inputText.trim()) return;

    const userMsg: Message = { id: Date.now().toString(), text: inputText.trim(), isUser: true, role: 'user' };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInputText('');

    // Format history for Gemini API
    const history = messages
      .filter(m => m.id !== 'initial') // Skip initial greeting
      .map(m => ({
        role: m.isUser ? 'user' : 'model',
        parts: [{ text: m.text }]
      }));

    chatMutation.mutate(
      { message: userMsg.text, history },
      {
        onSuccess: (res: any) => {
          if (res?.data?.text) {
            setMessages(prev => [
              ...prev,
              { id: Date.now().toString(), text: res.data.text, isUser: false, role: 'model' }
            ]);
          }
        },
        onError: () => {
          setMessages(prev => [
            ...prev,
            { id: Date.now().toString(), text: 'Sorry, I encountered an error. Please try again.', isUser: false, role: 'model' }
          ]);
        }
      }
    );
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isUser = item.isUser;
    
    return (
      <Animated.View 
        entering={FadeInUp.springify()} 
        style={[styles.messageWrapper, isUser ? styles.messageWrapperUser : styles.messageWrapperBot]}
      >
        {!isUser && (
          <View style={styles.botAvatar}>
            <Bot size={16} color={colors.white} />
          </View>
        )}
        <View style={[styles.messageBubble, isUser ? styles.userBubble : styles.botBubble]}>
          <Text style={[styles.messageText, isUser ? styles.userText : styles.botText]}>
            {item.text}
          </Text>
        </View>
      </Animated.View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('ai_assistant')}</Text>
      </View>

      <KeyboardAvoidingView 
        style={styles.keyboardView} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 90}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={item => item.id}
          renderItem={renderMessage}
          contentContainerStyle={styles.messageList}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
        />

        <Animated.View entering={FadeInDown.springify()} style={styles.inputContainer}>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder={t('ask_anything')}
              placeholderTextColor={colors.gray[400]}
              value={inputText}
              onChangeText={setInputText}
              multiline
              maxLength={500}
            />
            {chatMutation.isPending ? (
              <View style={styles.sendButton}>
                <ActivityIndicator size="small" color={colors.white} />
              </View>
            ) : (
              <TouchableOpacity 
                style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
                onPress={handleSend}
                disabled={!inputText.trim() || chatMutation.isPending}
              >
                <Send size={18} color={colors.white} />
              </TouchableOpacity>
            )}
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.md,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[100],
  },
  headerTitle: {
    ...typography.display,
    color: colors.gray[900],
  },
  messageList: {
    padding: spacing.xl,
    paddingBottom: spacing['3xl'],
  },
  messageWrapper: {
    flexDirection: 'row',
    marginBottom: spacing.lg,
    alignItems: 'flex-end',
    maxWidth: '85%',
  },
  messageWrapperUser: {
    alignSelf: 'flex-end',
  },
  messageWrapperBot: {
    alignSelf: 'flex-start',
  },
  botAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.green[700],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  messageBubble: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: 20,
    flexShrink: 1,
  },
  userBubble: {
    backgroundColor: colors.gray[900],
    borderBottomRightRadius: 4,
  },
  botBubble: {
    backgroundColor: colors.gray[100],
    borderBottomLeftRadius: 4,
  },
  messageText: {
    ...typography.body,
    lineHeight: 22,
  },
  userText: {
    color: colors.white,
  },
  botText: {
    color: colors.gray[900],
  },
  inputContainer: {
    padding: spacing.md,
    paddingBottom: Platform.OS === 'ios' ? spacing.xl : spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.gray[100],
    backgroundColor: colors.white,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: colors.gray[50],
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.gray[200],
    paddingRight: spacing.xs,
    paddingLeft: spacing.lg,
    paddingVertical: spacing.xs,
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 120,
    paddingTop: 10,
    paddingBottom: 10,
    ...typography.body,
    color: colors.gray[900],
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.green[700],
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: spacing.sm,
    marginBottom: 2,
  },
  sendButtonDisabled: {
    backgroundColor: colors.gray[300],
  },
});
