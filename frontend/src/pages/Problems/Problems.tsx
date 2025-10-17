import React, { useState, useEffect } from 'react';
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
import { problemsAPI } from '../../services/api';
import { Problem, ProblemFilters, Tag } from '../../types';
import toast from 'react-hot-toast';

const Problems: React.FC = () => {
  const navigate = useNavigate();
  const [filters, setFilters] = useState<ProblemFilters>({
    page: 1,
    limit: 12,
  });
  const [searchTerm, setSearchTerm] = useState('');

  const { data: problems = [], isLoading, error } = useQuery(
    ['problems', filters],
    () => problemsAPI.getProblems(filters),
    {
      keepPreviousData: true,
    }
  );

  const { data: tags = [] } = useQuery(
    'tags',
    () => problemsAPI.getTags(),
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };

  const handleSearchSubmit = () => {
    setFilters(prev => ({ ...prev, search: searchTerm, page: 1 }));
  };

  const handleDifficultyChange = (difficulty: string) => {
    setFilters(prev => ({ 
      ...prev, 
      difficulty: difficulty === 'all' ? undefined : difficulty,
      page: 1 
    }));
  };

  const handleTagToggle = (tagId: number) => {
    setFilters(prev => {
      const currentTags = prev.tag_ids || [];
      const newTags = currentTags.includes(tagId)
        ? currentTags.filter(id => id !== tagId)
        : [...currentTags, tagId];
      
      return { ...prev, tag_ids: newTags, page: 1 };
    });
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
      case 'easy': return 'Легко';
      case 'medium': return 'Средне';
      case 'hard': return 'Сложно';
      default: return difficulty;
    }
  };

  if (error) {
    toast.error('Ошибка загрузки задач');
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Задачи по программированию
      </Typography>

      {/* Filters */}
      <Box sx={{ mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label="Поиск задач"
              value={searchTerm}
              onChange={handleSearch}
              onKeyPress={(e) => e.key === 'Enter' && handleSearchSubmit()}
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth>
              <InputLabel>Сложность</InputLabel>
              <Select
                value={filters.difficulty || 'all'}
                label="Сложность"
                onChange={(e) => handleDifficultyChange(e.target.value)}
              >
                <MenuItem value="all">Все</MenuItem>
                <MenuItem value="easy">Легко</MenuItem>
                <MenuItem value="medium">Средне</MenuItem>
                <MenuItem value="hard">Сложно</MenuItem>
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

        {/* Tags */}
        <Box sx={{ mt: 2 }}>
          <Typography variant="subtitle2" gutterBottom>
            Теги:
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {tags.map((tag: Tag) => (
              <Chip
                key={tag.id}
                label={tag.name}
                color={filters.tag_ids?.includes(tag.id) ? 'primary' : 'default'}
                onClick={() => handleTagToggle(tag.id)}
                clickable
              />
            ))}
          </Box>
        </Box>
      </Box>

      {/* Problems Grid */}
      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Typography>Загрузка...</Typography>
        </Box>
      ) : (
        <>
          <Grid container spacing={3}>
            {problems.map((problem: Problem) => (
              <Grid item xs={12} sm={6} md={4} key={problem.id}>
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
                  onClick={() => navigate(`/problems/${problem.id}`)}
                >
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Typography variant="h6" component="h2" gutterBottom>
                      {problem.title}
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
                      {problem.description}
                    </Typography>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Chip
                        label={getDifficultyLabel(problem.difficulty)}
                        color={getDifficultyColor(problem.difficulty) as any}
                        size="small"
                      />
                      <Typography variant="body2" color="text.secondary">
                        Решено: {problem.solved_count}
                      </Typography>
                    </Box>

                    {problem.tags.length > 0 && (
                      <Box sx={{ mt: 1, display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {problem.tags.slice(0, 3).map((tag) => (
                          <Chip
                            key={tag.id}
                            label={tag.name}
                            size="small"
                            variant="outlined"
                          />
                        ))}
                        {problem.tags.length > 3 && (
                          <Chip
                            label={`+${problem.tags.length - 3}`}
                            size="small"
                            variant="outlined"
                          />
                        )}
                      </Box>
                    )}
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

export default Problems;
