import React, { useState } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  TextField,
  Button,
  Grid,
  Avatar,
  Chip,
  Divider,
} from '@mui/material';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../contexts/AuthContext';
import { useMutation, useQueryClient } from 'react-query';
import { apiService } from '../../services/api';
import toast from 'react-hot-toast';

const Profile: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    defaultValues: {
      full_name: user?.full_name || '',
      bio: user?.bio || '',
    },
  });

  const updateMutation = useMutation(
    (data: any) => apiService.updateUserProfile(data),
    {
      onSuccess: () => {
        toast.success('Профиль обновлен!');
        queryClient.invalidateQueries(['auth', 'me']);
        setIsEditing(false);
      },
      onError: (error: any) => {
        toast.error(error.message || 'Ошибка обновления профиля');
      },
    }
  );

  const onSubmit = (data: any) => {
    updateMutation.mutate(data);
  };

  const handleEdit = () => {
    setIsEditing(true);
    reset({
      full_name: user?.full_name || '',
      bio: user?.bio || '',
    });
  };

  const handleCancel = () => {
    setIsEditing(false);
    reset();
  };

  if (!user) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Typography>Загрузка...</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Профиль пользователя
      </Typography>

      <Paper sx={{ p: 4 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <Avatar
                sx={{ width: 120, height: 120, mb: 2, fontSize: '3rem' }}
                src={user.avatar_url}
              >
                {user.username.charAt(0).toUpperCase()}
              </Avatar>
              
              <Typography variant="h5" gutterBottom>
                {user.full_name || user.username}
              </Typography>
              
              <Typography variant="body2" color="text.secondary" gutterBottom>
                @{user.username}
              </Typography>
              
              <Chip
                label={user.role === 'admin' ? 'Администратор' : 'Пользователь'}
                color={user.role === 'admin' ? 'primary' : 'default'}
                size="small"
                sx={{ mb: 2 }}
              />

              <Typography variant="body2" color="text.secondary">
                Зарегистрирован: {new Date(user.created_at).toLocaleDateString()}
              </Typography>
            </Box>
          </Grid>

          <Grid item xs={12} md={8}>
            <Box sx={{ mb: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">
                  Информация о профиле
                </Typography>
                {!isEditing && (
                  <Button variant="outlined" onClick={handleEdit}>
                    Редактировать
                  </Button>
                )}
              </Box>

              {isEditing ? (
                <Box component="form" onSubmit={handleSubmit(onSubmit)}>
                  <TextField
                    fullWidth
                    label="Полное имя"
                    margin="normal"
                    {...register('full_name')}
                    error={!!errors.full_name}
                    helperText={errors.full_name?.message}
                  />
                  
                  <TextField
                    fullWidth
                    label="О себе"
                    margin="normal"
                    multiline
                    rows={4}
                    {...register('bio')}
                    error={!!errors.bio}
                    helperText={errors.bio?.message}
                  />

                  <Box sx={{ mt: 2, display: 'flex', gap: 2 }}>
                    <Button
                      type="submit"
                      variant="contained"
                      disabled={updateMutation.isLoading}
                    >
                      {updateMutation.isLoading ? 'Сохранение...' : 'Сохранить'}
                    </Button>
                    <Button variant="outlined" onClick={handleCancel}>
                      Отмена
                    </Button>
                  </Box>
                </Box>
              ) : (
                <Box>
                  <Typography variant="body1" gutterBottom>
                    <strong>Email:</strong> {user.email}
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    <strong>Полное имя:</strong> {user.full_name || 'Не указано'}
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    <strong>О себе:</strong> {user.bio || 'Не указано'}
                  </Typography>
                </Box>
              )}
            </Box>

            <Divider sx={{ my: 3 }} />

            <Box>
              <Typography variant="h6" gutterBottom>
                Статистика
              </Typography>
              
              <Grid container spacing={2}>
                <Grid item xs={6} sm={3}>
                  <Paper sx={{ p: 2, textAlign: 'center' }}>
                    <Typography variant="h4" color="primary">
                      0
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Решенных задач
                    </Typography>
                  </Paper>
                </Grid>
                
                <Grid item xs={6} sm={3}>
                  <Paper sx={{ p: 2, textAlign: 'center' }}>
                    <Typography variant="h4" color="secondary">
                      0
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Отправок
                    </Typography>
                  </Paper>
                </Grid>
                
                <Grid item xs={6} sm={3}>
                  <Paper sx={{ p: 2, textAlign: 'center' }}>
                    <Typography variant="h4" color="success.main">
                      0
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Достижений
                    </Typography>
                  </Paper>
                </Grid>
                
                <Grid item xs={6} sm={3}>
                  <Paper sx={{ p: 2, textAlign: 'center' }}>
                    <Typography variant="h4" color="warning.main">
                      0
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Курсов пройдено
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>
            </Box>
          </Grid>
        </Grid>
      </Paper>
    </Container>
  );
};

export default Profile;
