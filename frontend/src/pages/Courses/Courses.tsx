import React, { useState } from 'react';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Pagination,
} from '@mui/material';
import { useQuery } from 'react-query';
import { useNavigate } from 'react-router-dom';
import { coursesAPI } from '../../services/api';
import { Course, CourseFilters } from '../../types';

const Courses: React.FC = () => {
  const navigate = useNavigate();
  const [filters, setFilters] = useState<CourseFilters>({
    page: 1,
    limit: 12,
  });
  const [searchTerm, setSearchTerm] = useState('');

  const { data: courses = [], isLoading, error } = useQuery(
    ['courses', filters],
    () => coursesAPI.getCourses(filters),
    {
      keepPreviousData: true,
    }
  );

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };

  const handleSearchSubmit = () => {
    // В реальном приложении здесь будет поиск
    console.log('Search:', searchTerm);
  };

  const handleLanguageChange = (language: string) => {
    setFilters(prev => ({ 
      ...prev, 
      language: language === 'all' ? undefined : language,
      page: 1 
    }));
  };

  const handleDifficultyChange = (difficulty: string) => {
    setFilters(prev => ({ 
      ...prev, 
      difficulty: difficulty === 'all' ? undefined : difficulty,
      page: 1 
    }));
  };

  const handlePageChange = (event: React.ChangeEvent<unknown>, page: number) => {
    setFilters(prev => ({ ...prev, page }));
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

  const languages = ['Python', 'JavaScript', 'Java', 'C++', 'C#', 'Go', 'Rust', 'PHP', 'Ruby', 'Swift'];

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Курсы программирования
      </Typography>

      {/* Filters */}
      <Box sx={{ mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label="Поиск курсов"
              value={searchTerm}
              onChange={handleSearch}
              onKeyPress={(e) => e.key === 'Enter' && handleSearchSubmit()}
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth>
              <InputLabel>Язык</InputLabel>
              <Select
                value={filters.language || 'all'}
                label="Язык"
                onChange={(e) => handleLanguageChange(e.target.value)}
              >
                <MenuItem value="all">Все языки</MenuItem>
                {languages.map((lang) => (
                  <MenuItem key={lang} value={lang.toLowerCase()}>
                    {lang}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth>
              <InputLabel>Уровень</InputLabel>
              <Select
                value={filters.difficulty || 'all'}
                label="Уровень"
                onChange={(e) => handleDifficultyChange(e.target.value)}
              >
                <MenuItem value="all">Все уровни</MenuItem>
                <MenuItem value="easy">Начинающий</MenuItem>
                <MenuItem value="medium">Средний</MenuItem>
                <MenuItem value="hard">Продвинутый</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <Button
              variant="contained"
              onClick={handleSearchSubmit}
              sx={{ height: '56px' }}
            >
              Поиск
            </Button>
          </Grid>
        </Grid>
      </Box>

      {/* Courses Grid */}
      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Typography>Загрузка...</Typography>
        </Box>
      ) : (
        <>
          <Grid container spacing={3}>
            {courses.map((course: Course) => (
              <Grid item xs={12} sm={6} md={4} key={course.id}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    cursor: 'pointer',
                    transition: 'transform 0.2s',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                    },
                  }}
                  onClick={() => navigate(`/courses/${course.id}`)}
                >
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Typography variant="h6" component="h2" gutterBottom>
                      {course.title}
                    </Typography>
                    
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{
                        display: '-webkit-box',
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        mb: 2,
                      }}
                    >
                      {course.description}
                    </Typography>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Chip
                        label={course.language}
                        size="small"
                        variant="outlined"
                      />
                      <Chip
                        label={getDifficultyLabel(course.difficulty_level)}
                        color={getDifficultyColor(course.difficulty_level) as any}
                        size="small"
                      />
                    </Box>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2" color="text.secondary">
                        {course.lessons_count} уроков
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {course.enrolled_count} студентов
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          {/* Pagination */}
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
            <Pagination
              count={Math.ceil(100 / (filters.limit || 12))} // В реальном приложении получать с сервера
              page={filters.page || 1}
              onChange={handlePageChange}
              color="primary"
            />
          </Box>
        </>
      )}
    </Container>
  );
};

export default Courses;
