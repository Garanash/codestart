import React, { useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Tabs,
  Tab,
  Paper,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Card,
  CardContent,
  CardActions,
  Chip,
  IconButton,
  Alert,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Code as CodeIcon,
  People as PeopleIcon,
  School as SchoolIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { adminAPI, problemsAPI, coursesAPI } from '../../services/api';
import { Problem, Tag, Course, User } from '../../types';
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
      id={`admin-tabpanel-${index}`}
      aria-labelledby={`admin-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const AdminPanel: React.FC = () => {
  const queryClient = useQueryClient();
  const [tabValue, setTabValue] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogType, setDialogType] = useState<'problem' | 'tag' | 'course' | 'user'>('problem');
  const [editingItem, setEditingItem] = useState<any>(null);

  // Queries
  const { data: problems = [] } = useQuery('admin-problems', () => problemsAPI.getProblems({ limit: 100 }));
  const { data: tags = [] } = useQuery('admin-tags', () => problemsAPI.getTags());
  const { data: courses = [] } = useQuery('admin-courses', () => coursesAPI.getCourses({ limit: 100 }));
  const { data: users = [] } = useQuery('admin-users', () => adminAPI.getUsers());

  // Mutations
  const createProblemMutation = useMutation(adminAPI.createProblem, {
    onSuccess: () => {
      queryClient.invalidateQueries('admin-problems');
      setDialogOpen(false);
      toast.success('Задача создана!');
    },
    onError: (error: any) => toast.error(error.message || 'Ошибка создания задачи'),
  });

  const updateProblemMutation = useMutation(
    ({ id, data }: { id: number; data: any }) => adminAPI.updateProblem(id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('admin-problems');
        setDialogOpen(false);
        toast.success('Задача обновлена!');
      },
      onError: (error: any) => toast.error(error.message || 'Ошибка обновления задачи'),
    }
  );

  const deleteProblemMutation = useMutation(adminAPI.deleteProblem, {
    onSuccess: () => {
      queryClient.invalidateQueries('admin-problems');
      toast.success('Задача удалена!');
    },
    onError: (error: any) => toast.error(error.message || 'Ошибка удаления задачи'),
  });

  const createTagMutation = useMutation(adminAPI.createTag, {
    onSuccess: () => {
      queryClient.invalidateQueries('admin-tags');
      setDialogOpen(false);
      toast.success('Тег создан!');
    },
    onError: (error: any) => toast.error(error.message || 'Ошибка создания тега'),
  });

  const updateTagMutation = useMutation(
    ({ id, data }: { id: number; data: any }) => adminAPI.updateTag(id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('admin-tags');
        setDialogOpen(false);
        toast.success('Тег обновлен!');
      },
      onError: (error: any) => toast.error(error.message || 'Ошибка обновления тега'),
    }
  );

  const createCourseMutation = useMutation(adminAPI.createCourse, {
    onSuccess: () => {
      queryClient.invalidateQueries('admin-courses');
      setDialogOpen(false);
      toast.success('Курс создан!');
    },
    onError: (error: any) => toast.error(error.message || 'Ошибка создания курса'),
  });

  const updateCourseMutation = useMutation(
    ({ id, data }: { id: number; data: any }) => adminAPI.updateCourse(id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('admin-courses');
        setDialogOpen(false);
        toast.success('Курс обновлен!');
      },
      onError: (error: any) => toast.error(error.message || 'Ошибка обновления курса'),
    }
  );

  const deleteCourseMutation = useMutation(adminAPI.deleteCourse, {
    onSuccess: () => {
      queryClient.invalidateQueries('admin-courses');
      toast.success('Курс удален!');
    },
    onError: (error: any) => toast.error(error.message || 'Ошибка удаления курса'),
  });

  const deleteUserMutation = useMutation(adminAPI.deleteUser, {
    onSuccess: () => {
      queryClient.invalidateQueries('admin-users');
      toast.success('Пользователь удален!');
    },
    onError: (error: any) => toast.error(error.message || 'Ошибка удаления пользователя'),
  });

  const handleOpenDialog = (type: 'problem' | 'tag' | 'course' | 'user', item?: any) => {
    setDialogType(type);
    setEditingItem(item || null);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingItem(null);
  };

  const handleSubmit = (data: any) => {
    switch (dialogType) {
      case 'problem':
        if (editingItem) {
          updateProblemMutation.mutate({ id: editingItem.id, data });
        } else {
          createProblemMutation.mutate(data);
        }
        break;
      case 'tag':
        if (editingItem) {
          updateTagMutation.mutate({ id: editingItem.id, data });
        } else {
          createTagMutation.mutate(data);
        }
        break;
      case 'course':
        if (editingItem) {
          updateCourseMutation.mutate({ id: editingItem.id, data });
        } else {
          createCourseMutation.mutate(data);
        }
        break;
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

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Админ-панель
      </Typography>

      <Paper sx={{ width: '100%' }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
            <Tab icon={<CodeIcon />} label="Задачи" />
            <Tab icon={<SchoolIcon />} label="Курсы" />
            <Tab label="Теги" />
            <Tab icon={<PeopleIcon />} label="Пользователи" />
          </Tabs>
        </Box>

        {/* Problems Tab */}
        <TabPanel value={tabValue} index={0}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6">Управление задачами</Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => handleOpenDialog('problem')}
            >
              Добавить задачу
            </Button>
          </Box>

          <Grid container spacing={2}>
            {problems.map((problem: Problem) => (
              <Grid item xs={12} sm={6} md={4} key={problem.id}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {problem.title}
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        mb: 2,
                      }}
                    >
                      {problem.description}
                    </Typography>
                    <Chip
                      label={getDifficultyLabel(problem.difficulty)}
                      color={getDifficultyColor(problem.difficulty) as any}
                      size="small"
                    />
                  </CardContent>
                  <CardActions>
                    <IconButton
                      size="small"
                      onClick={() => handleOpenDialog('problem', problem)}
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => deleteProblemMutation.mutate(problem.id)}
                      color="error"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        </TabPanel>

        {/* Courses Tab */}
        <TabPanel value={tabValue} index={1}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6">Управление курсами</Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => handleOpenDialog('course')}
            >
              Добавить курс
            </Button>
          </Box>

          <Grid container spacing={2}>
            {courses.map((course: Course) => (
              <Grid item xs={12} sm={6} md={4} key={course.id}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {course.title}
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        mb: 2,
                      }}
                    >
                      {course.description}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Chip label={course.language} size="small" variant="outlined" />
                      <Chip
                        label={getDifficultyLabel(course.difficulty_level)}
                        color={getDifficultyColor(course.difficulty_level) as any}
                        size="small"
                      />
                    </Box>
                  </CardContent>
                  <CardActions>
                    <IconButton
                      size="small"
                      onClick={() => handleOpenDialog('course', course)}
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => deleteCourseMutation.mutate(course.id)}
                      color="error"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        </TabPanel>

        {/* Tags Tab */}
        <TabPanel value={tabValue} index={2}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6">Управление тегами</Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => handleOpenDialog('tag')}
            >
              Добавить тег
            </Button>
          </Box>

          <Grid container spacing={2}>
            {tags.map((tag: Tag) => (
              <Grid item xs={12} sm={6} md={3} key={tag.id}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {tag.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {tag.description}
                    </Typography>
                  </CardContent>
                  <CardActions>
                    <IconButton
                      size="small"
                      onClick={() => handleOpenDialog('tag', tag)}
                    >
                      <EditIcon />
                    </IconButton>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        </TabPanel>

        {/* Users Tab */}
        <TabPanel value={tabValue} index={3}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6">Управление пользователями</Typography>
          </Box>

          <Grid container spacing={2}>
            {users.map((user: User) => (
              <Grid item xs={12} sm={6} md={4} key={user.id}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {user.username}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      {user.email}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      {user.full_name || 'Имя не указано'}
                    </Typography>
                    <Chip
                      label={user.role === 'admin' ? 'Администратор' : 'Пользователь'}
                      color={user.role === 'admin' ? 'primary' : 'default'}
                      size="small"
                    />
                  </CardContent>
                  <CardActions>
                    <IconButton
                      size="small"
                      onClick={() => deleteUserMutation.mutate(user.id)}
                      color="error"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        </TabPanel>
      </Paper>

      {/* Dialog for creating/editing items */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingItem ? 'Редактировать' : 'Создать'} {dialogType === 'problem' ? 'задачу' : dialogType === 'tag' ? 'тег' : dialogType === 'course' ? 'курс' : 'пользователя'}
        </DialogTitle>
        <DialogContent>
          <Alert severity="info">
            Форма для создания/редактирования будет реализована в следующей итерации
          </Alert>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Отмена</Button>
          <Button onClick={handleCloseDialog} variant="contained">
            Сохранить
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default AdminPanel;
