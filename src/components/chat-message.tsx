import { Bot, User, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Message } from '@/lib/types';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Card,
  CardContent,
  CardFooter,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from './ui/separator';

export function ChatMessage({ message }: { message: Message }) {
  const { role, content, evaluation } = message;
  const isUser = role === 'user';

  return (
    <div
      className={cn(
        'flex items-start gap-4',
        isUser ? 'justify-end' : 'justify-start'
      )}
    >
      {!isUser && (
        <Avatar className="h-10 w-10 border-2 border-primary">
          <AvatarFallback className="bg-primary/10 text-primary">
            <Bot />
          </AvatarFallback>
        </Avatar>
      )}

      <div className={cn('max-w-xl w-full', isUser ? 'order-1' : 'order-2')}>
        <Card className={cn(isUser ? 'bg-primary text-primary-foreground' : 'bg-muted')}>
          <CardContent className="p-4 text-base">{content}</CardContent>
          {isUser && evaluation && (
            <>
              <Separator className="bg-primary-foreground/20" />
              <CardFooter className="p-4 flex flex-col items-start gap-3">
                  <div className='flex items-center gap-2'>
                    <Badge variant="secondary" className="flex items-center gap-1">
                      <Star className="h-3 w-3" />
                      Score: {evaluation.score}/10
                    </Badge>
                  </div>
                  <p className="text-sm font-semibold">Feedback:</p>
                  <p className="text-sm">{evaluation.feedback}</p>
              </CardFooter>
            </>
          )}
        </Card>
      </div>

      {isUser && (
        <Avatar className="h-10 w-10 border-2 border-accent order-2">
          <AvatarFallback className="bg-accent/10 text-accent">
            <User />
          </AvatarFallback>
        </Avatar>
      )}
    </div>
  );
}
