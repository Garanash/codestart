import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Button,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  Divider,
} from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Editor } from '@monaco-editor/react';
import { problemsAPI } from '../../services/api';
import { ProblemDetail, Submission, SubmissionCreate } from '../../types';
import toast from 'react-hot-toast';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const ProblemDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [tabValue, setTabValue] = useState(0);
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('python');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: problem, isLoading, error } = useQuery(
    ['problem', id],
    () => problemsAPI.getProblem(Number(id)),
    {
      enabled: !!id,
    }
  );

  const { data: submissions = [] } = useQuery(
    ['submissions', id],
    () => problemsAPI.getProblemSubmissions(Number(id)),
    {
      enabled: !!id,
    }
  );

  const submitMutation = useMutation(
    (submission: SubmissionCreate) => problemsAPI.submitSolution(submission),
    {
      onSuccess: () => {
        toast.success('Решение отправлено на проверку!');
        queryClient.invalidateQueries(['submissions', id]);
        setTabValue(2); // Переключаемся на вкладку с результатами
      },
      onError: (error: any) => {
        toast.error(error.message || 'Ошибка отправки решения');
      },
    }
  );

  useEffect(() => {
    if (problem) {
      // Устанавливаем базовый код в зависимости от языка
      const defaultCode = getDefaultCode(language);
      setCode(defaultCode);
    }
  }, [problem, language]);

  const getDefaultCode = (lang: string) => {
    switch (lang) {
      case 'python':
        return `def solution():
    # Ваш код здесь
    pass

# Для чтения входных данных
if __name__ == "__main__":
    # Пример чтения входных данных
    pass`;
      case 'javascript':
        return `function solution() {
    // Ваш код здесь
}

// Для чтения входных данных
const readline = require('readline');
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

rl.on('line', (line) => {
    // Обработка входных данных
});`;
      case 'java':
        return `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        // Ваш код здесь
    }
}`;
      case 'cpp':
        return `#include <iostream>
#include <vector>
#include <string>

using namespace std;

int main() {
    // Ваш код здесь
    return 0;
}`;
      default:
        return '';
    }
  };

  const handleSubmit = async () => {
    if (!problem || !code.trim()) {
      toast.error('Введите код для отправки');
      return;
    }

    setIsSubmitting(true);
    try {
      await submitMutation.mutateAsync({
        problem_id: problem.id,
        code: code.trim(),
        language,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'success';
      case 'medium': return 'warning';
      case 'hard': return 'error';
      default: return 'default';
    }
  };

  const getDifficultyLabel = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'Легко';
      case 'medium': return 'Средне';
      case 'hard': return 'Сложно';
      default: return difficulty;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted': return 'success';
      case 'wrong_answer': return 'error';
      case 'time_limit_exceeded': return 'warning';
      case 'runtime_error': return 'error';
      case 'compilation_error': return 'error';
      case 'pending': return 'info';
      default: return 'default';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'accepted': return 'Принято';
      case 'wrong_answer': return 'Неверный ответ';
      case 'time_limit_exceeded': return 'Превышено время';
      case 'runtime_error': return 'Ошибка выполнения';
      case 'compilation_error': return 'Ошибка компиляции';
      case 'pending': return 'Проверяется';
      default: return status;
    }
  };

  if (isLoading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Typography>Загрузка...</Typography>
      </Container>
    );
  }

  if (error || !problem) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Alert severity="error">Задача не найдена</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Grid container spacing={3}>
        {/* Problem Description */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h4" component="h1">
                {problem.title}
              </Typography>
              <Chip
                label={getDifficultyLabel(problem.difficulty)}
                color={getDifficultyColor(problem.difficulty) as any}
              />
            </Box>

            <Typography variant="body1" sx={{ mb: 2, whiteSpace: 'pre-wrap' }}>
              {problem.description}
            </Typography>

            {problem.tags.length > 0 && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Теги:
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {problem.tags.map((tag) => (
                    <Chip key={tag.id} label={tag.name} size="small" />
                  ))}
                </Box>
              </Box>
            )}

            <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Лимит времени: {problem.time_limit}мс
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Лимит памяти: {problem.memory_limit}МБ
              </Typography>
            </Box>
          </Paper>
        </Grid>

        {/* Code Editor and Submissions */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ height: '100%' }}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
                <Tab label="Код" />
                <Tab label="Тесты" />
                <Tab label="Результаты" />
              </Tabs>
            </Box>

            <TabPanel value={tabValue} index={0}>
              <Box sx={{ mb: 2 }}>
                <FormControl size="small" sx={{ minWidth: 120 }}>
                  <InputLabel>Язык</InputLabel>
                  <Select
                    value={language}
                    label="Язык"
                    onChange={(e) => setLanguage(e.target.value)}
                  >
                    <MenuItem value="python">Python</MenuItem>
                    <MenuItem value="javascript">JavaScript</MenuItem>
                    <MenuItem value="java">Java</MenuItem>
                    <MenuItem value="cpp">C++</MenuItem>
                  </Select>
                </FormControl>
              </Box>

              <Box sx={{ height: 400, mb: 2 }}>
                <Editor
                  height="100%"
                  language={language}
                  value={code}
                  onChange={(value) => setCode(value || '')}
                  theme="vs-dark"
                  options={{
                    minimap: { enabled: false },
                    fontSize: 14,
                    lineNumbers: 'on',
                    roundedSelection: false,
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                  }}
                />
              </Box>

              <Button
                variant="contained"
                onClick={handleSubmit}
                disabled={isSubmitting || !code.trim()}
                fullWidth
              >
                {isSubmitting ? 'Отправка...' : 'Отправить решение'}
              </Button>
            </TabPanel>

            <TabPanel value={tabValue} index={1}>
              <Typography variant="h6" gutterBottom>
                Тестовые случаи
              </Typography>
              {problem.test_cases.map((testCase, index) => (
                <Box key={testCase.id} sx={{ mb: 2 }}>
                  <Typography variant="subtitle2">
                    Тест {index + 1}
                  </Typography>
                  <Typography variant="body2" sx={{ fontFamily: 'monospace', bgcolor: 'grey.100', p: 1, borderRadius: 1 }}>
                    Входные данные:
                    <br />
                    {testCase.input_data}
                  </Typography>
                  <Typography variant="body2" sx={{ fontFamily: 'monospace', bgcolor: 'grey.100', p: 1, borderRadius: 1, mt: 1 }}>
                    Ожидаемый результат:
                    <br />
                    {testCase.expected_output}
                  </Typography>
                  {index < problem.test_cases.length - 1 && <Divider sx={{ mt: 2 }} />}
                </Box>
              ))}
            </TabPanel>

            <TabPanel value={tabValue} index={2}>
              <Typography variant="h6" gutterBottom>
                Результаты отправок
              </Typography>
              {submissions.length === 0 ? (
                <Typography color="text.secondary">
                  Пока нет отправок
                </Typography>
              ) : (
                <List>
                  {submissions.map((submission: Submission) => (
                    <ListItem key={submission.id} divider>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="body2">
                              {submission.language} • {new Date(submission.created_at).toLocaleString()}
                            </Typography>
                            <Chip
                              label={getStatusLabel(submission.status)}
                              color={getStatusColor(submission.status) as any}
                              size="small"
                            />
                          </Box>
                        }
                        secondary={
                          <Box>
                            {submission.execution_time && (
                              <Typography variant="caption" color="text.secondary">
                                Время: {submission.execution_time}мс
                              </Typography>
                            )}
                            {submission.memory_used && (
                              <Typography variant="caption" color="text.secondary" sx={{ ml: 2 }}>
                                Память: {submission.memory_used}МБ
                              </Typography>
                            )}
                          </Box>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              )}
            </TabPanel>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default ProblemDetailPage;
