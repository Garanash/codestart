import React, { useState } from 'react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Button,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemButton,
  Divider,
  LinearProgress,
  Alert,
} from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { coursesAPI } from '../../services/api';
import { CourseDetail, Lesson } from '../../types';
import toast from 'react-hot-toast';

const CourseDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);

  const { data: course, isLoading, error } = useQuery(
    ['course', id],
    () => coursesAPI.getCourse(Number(id)),
    {
      enabled: !!id,
    }
  );

  const enrollMutation = useMutation(
    () => coursesAPI.enrollInCourse(Number(id)),
    {
      onSuccess: () => {
        toast.success('Вы успешно записались на курс!');
        queryClient.invalidateQueries(['course', id]);
      },
      onError: (error: any) => {
        toast.error(error.message || 'Ошибка записи на курс');
      },
    }
  );

  const completeLessonMutation = useMutation(
    (lessonId: number) => coursesAPI.completeLesson(lessonId),
    {
      onSuccess: () => {
        toast.success('Урок завершен!');
        queryClient.invalidateQueries(['course', id]);
      },
      onError: (error: any) => {
        toast.error(error.message || 'Ошибка завершения урока');
      },
    }
  );

  const handleEnroll = () => {
    enrollMutation.mutate();
  };

  const handleLessonClick = (lesson: Lesson) => {
    setSelectedLesson(lesson);
  };

  const handleCompleteLesson = (lessonId: number) => {
    completeLessonMutation.mutate(lessonId);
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
      case 'easy': return 'Начинающий';
      case 'medium': return 'Средний';
      case 'hard': return 'Продвинутый';
      default: return difficulty;
    }
  };

  const calculateProgress = () => {
    if (!course) return 0;
    // В реальном приложении здесь будет логика подсчета прогресса
    return 0;
  };

  if (isLoading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Typography>Загрузка...</Typography>
      </Container>
    );
  }

  if (error || !course) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Alert severity="error">Курс не найден</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Grid container spacing={3}>
        {/* Course Info */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
              <Typography variant="h4" component="h1">
                {course.title}
              </Typography>
              <Chip
                label={getDifficultyLabel(course.difficulty_level)}
                color={getDifficultyColor(course.difficulty_level) as any}
              />
            </Box>

            <Typography variant="body1" sx={{ mb: 2, whiteSpace: 'pre-wrap' }}>
              {course.description}
            </Typography>

            <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
              <Chip label={course.language} variant="outlined" />
              <Typography variant="body2" color="text.secondary">
                {course.lessons_count} уроков
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {course.enrolled_count} студентов
              </Typography>
            </Box>

            <Button
              variant="contained"
              size="large"
              onClick={handleEnroll}
              disabled={enrollMutation.isLoading}
            >
              {enrollMutation.isLoading ? 'Запись...' : 'Записаться на курс'}
            </Button>
          </Paper>

          {/* Course Content */}
          <Paper sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>
              Содержание курса
            </Typography>
            
            <List>
              {course.lessons.map((lesson, index) => (
                <React.Fragment key={lesson.id}>
                  <ListItem disablePadding>
                    <ListItemButton onClick={() => handleLessonClick(lesson)}>
                      <ListItemText
                        primary={`${index + 1}. ${lesson.title}`}
                        secondary={
                          <Box sx={{ mt: 1 }}>
                            <Typography variant="body2" color="text.secondary">
                              {lesson.content.substring(0, 100)}...
                            </Typography>
                          </Box>
                        }
                      />
                    </ListItemButton>
                  </ListItem>
                  {index < course.lessons.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          </Paper>
        </Grid>

        {/* Sidebar */}
        <Grid item xs={12} md={4}>
          {/* Progress */}
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Прогресс курса
            </Typography>
            <Box sx={{ mb: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2">Завершено</Typography>
                <Typography variant="body2">{calculateProgress()}%</Typography>
              </Box>
              <LinearProgress variant="determinate" value={calculateProgress()} />
            </Box>
            <Typography variant="body2" color="text.secondary">
              0 из {course.lessons_count} уроков завершено
            </Typography>
          </Paper>

          {/* Course Stats */}
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Статистика курса
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2">Уроков:</Typography>
                <Typography variant="body2" fontWeight="bold">
                  {course.lessons_count}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2">Студентов:</Typography>
                <Typography variant="body2" fontWeight="bold">
                  {course.enrolled_count}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2">Язык:</Typography>
                <Typography variant="body2" fontWeight="bold">
                  {course.language}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2">Уровень:</Typography>
                <Typography variant="body2" fontWeight="bold">
                  {getDifficultyLabel(course.difficulty_level)}
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Lesson Detail Modal */}
      {selectedLesson && (
        <Paper sx={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '80%', maxWidth: 800, maxHeight: '80%', overflow: 'auto', zIndex: 1000 }}>
          <Box sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h5">
                {selectedLesson.title}
              </Typography>
              <Button onClick={() => setSelectedLesson(null)}>
                Закрыть
              </Button>
            </Box>
            
            <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', mb: 3 }}>
              {selectedLesson.content}
            </Typography>

            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                variant="contained"
                onClick={() => handleCompleteLesson(selectedLesson.id)}
                disabled={completeLessonMutation.isLoading}
              >
                {completeLessonMutation.isLoading ? 'Завершение...' : 'Завершить урок'}
              </Button>
              <Button variant="outlined" onClick={() => setSelectedLesson(null)}>
                Закрыть
              </Button>
            </Box>
          </Box>
        </Paper>
      )}
    </Container>
  );
};

export default CourseDetailPage;
