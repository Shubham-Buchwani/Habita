import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../lib/api-client';
import { Image as ImageIcon, Plus, Trash2 } from 'lucide-react';

export default function PhotosPage() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ title: '' });
  const [activeAlbum, setActiveAlbum] = useState<string | null>(null);
  const [photoUrl, setPhotoUrl] = useState('');

  const { data: albums, isLoading } = useQuery({
    queryKey: ['galleryAlbums'],
    queryFn: async () => {
      const response = await apiClient.get('/gallery');
      return response.data.data;
    }
  });

  const { data: albumDetails } = useQuery({
    queryKey: ['galleryAlbum', activeAlbum],
    queryFn: async () => {
      if (!activeAlbum) return null;
      const response = await apiClient.get(`/gallery/${activeAlbum}`);
      return response.data.data;
    },
    enabled: !!activeAlbum
  });

  const createAlbumMutation = useMutation({
    mutationFn: async (title: string) => {
      return apiClient.post('/gallery', { title });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['galleryAlbums'] });
      setIsModalOpen(false);
      setFormData({ title: '' });
    }
  });

  const uploadPhotoMutation = useMutation({
    mutationFn: async ({ albumId, url }: { albumId: string, url: string }) => {
      return apiClient.post(`/gallery/${albumId}/photos`, { url });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['galleryAlbum', activeAlbum] });
      queryClient.invalidateQueries({ queryKey: ['galleryAlbums'] });
      setPhotoUrl('');
    }
  });

  const deletePhotoMutation = useMutation({
    mutationFn: async (photoId: string) => {
      return apiClient.delete(`/gallery/photos/${photoId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['galleryAlbum', activeAlbum] });
    }
  });

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <header className="page-header">
          <h1 className="page-title">{activeAlbum && albumDetails ? albumDetails.title : 'Photos & Events'}</h1>
          <p className="page-subtitle">Manage society event galleries and shared photos.</p>
        </header>
        {activeAlbum ? (
          <button onClick={() => setActiveAlbum(null)} style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--primary-green)', color: 'var(--primary-green)', background: 'transparent' }}>
            Back to Albums
          </button>
        ) : (
          <button onClick={() => setIsModalOpen(true)} style={{ backgroundColor: 'var(--primary-green)', color: '#000', padding: '12px 24px', borderRadius: '8px', fontWeight: 600 }}>
            + Create Album
          </button>
        )}
      </div>

      {isLoading && !activeAlbum && <p>Loading albums...</p>}

      {!activeAlbum ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '24px' }}>
          {albums?.map((album: any) => (
            <div 
              key={album.id} 
              className="glass-panel" 
              style={{ cursor: 'pointer', padding: 0, overflow: 'hidden' }}
              onClick={() => setActiveAlbum(album.id)}
            >
              <div style={{ height: '150px', backgroundColor: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {album.coverUrl ? (
                  <img src={album.coverUrl} alt="Cover" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <ImageIcon size={40} color="var(--text-muted)" />
                )}
              </div>
              <div style={{ padding: '16px' }}>
                <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '4px' }}>{album.title}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>{album._count?.photos || 0} photos</p>
              </div>
            </div>
          ))}
          {albums?.length === 0 && <p style={{ color: 'var(--text-muted)' }}>No albums created yet.</p>}
        </div>
      ) : (
        <div>
          <div className="glass-panel" style={{ display: 'flex', gap: '16px', marginBottom: '24px', alignItems: 'center' }}>
            <input 
              type="text" 
              placeholder="Paste image URL here..." 
              value={photoUrl}
              onChange={e => setPhotoUrl(e.target.value)}
              style={{ flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', backgroundColor: 'rgba(0,0,0,0.2)', color: 'white' }}
            />
            <button 
              disabled={!photoUrl || uploadPhotoMutation.isPending}
              onClick={() => uploadPhotoMutation.mutate({ albumId: activeAlbum, url: photoUrl })}
              style={{ backgroundColor: 'var(--primary-green)', color: '#000', padding: '12px 24px', borderRadius: '8px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <Plus size={18} /> Upload Photo
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
            {albumDetails?.photos?.map((photo: any) => (
              <div key={photo.id} style={{ position: 'relative', aspectRatio: '1/1', borderRadius: '12px', overflow: 'hidden' }}>
                <img src={photo.url} alt="Gallery item" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <button 
                  onClick={() => deletePhotoMutation.mutate(photo.id)}
                  style={{ position: 'absolute', top: 8, right: 8, backgroundColor: 'rgba(239, 68, 68, 0.9)', padding: '8px', borderRadius: '50%', border: 'none', cursor: 'pointer' }}
                >
                  <Trash2 size={16} color="white" />
                </button>
              </div>
            ))}
            {albumDetails?.photos?.length === 0 && <p style={{ color: 'var(--text-muted)' }}>No photos in this album.</p>}
          </div>
        </div>
      )}

      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="glass-panel" style={{ width: '400px', backgroundColor: '#1A1A1A' }}>
            <h2 style={{ marginBottom: 20 }}>Create New Album</h2>
            <form onSubmit={e => { e.preventDefault(); createAlbumMutation.mutate(formData.title); }} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ display: 'block', marginBottom: 8, color: 'var(--text-muted)' }}>Album Title</label>
                <input 
                  type="text" 
                  value={formData.title}
                  onChange={e => setFormData({ title: e.target.value })}
                  required
                  placeholder="e.g. Diwali Celebration 2026"
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', backgroundColor: 'rgba(255,255,255,0.05)', color: 'white' }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 12 }}>
                <button type="button" onClick={() => setIsModalOpen(false)} style={{ padding: '10px 20px', color: 'white' }}>Cancel</button>
                <button type="submit" disabled={createAlbumMutation.isPending} style={{ padding: '10px 20px', backgroundColor: 'var(--primary-green)', color: 'black', borderRadius: '8px', fontWeight: 600 }}>
                  {createAlbumMutation.isPending ? 'Creating...' : 'Create Album'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
