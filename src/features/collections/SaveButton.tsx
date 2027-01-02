import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { favoriteQuery, updateFavorite } from '@/services/collections';
import type { Favorite } from '@/domain/contracts';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { ErrorMessage } from '@/components/State';
import s from './SaveButton.module.css';
export function SaveButton({ kind, id, label }: Favorite & { label: string }) {
  const client = useQueryClient();
  const saved = useQuery(favoriteQuery);
  const mutation = useMutation({
    mutationFn: updateFavorite,
    scope: { id: 'favorites' },
    onSuccess: (items) => client.setQueryData(favoriteQuery.queryKey, items),
  });
  const selected = saved.data?.some((x) => x.kind === kind && x.id === id) ?? false;
  return (
    <>
      <Button
        variant="heart"
        disabled={saved.isPending || mutation.isPending}
        aria-label={'Save ' + label + ' to favorites'}
        aria-pressed={selected}
        onClick={() => {
          if (saved.isError) void saved.refetch();
          else mutation.mutate({ kind, id, remove: selected });
        }}
      >
        <Icon name="heart" />
      </Button>
      {(saved.isError || mutation.isError) && (
        <div className={s.issue}>
          <ErrorMessage>Favorites unavailable. Tap the heart to retry.</ErrorMessage>
        </div>
      )}
    </>
  );
}
