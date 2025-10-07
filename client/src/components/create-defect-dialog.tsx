import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

export function CreateDefectDialog() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();

  // Проверяем, может ли пользователь создавать дефекты
  const canCreateDefect = user && (user.role === 'admin' || user.role === 'manager');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Defect created");
    setOpen(false);
  };

  if (!canCreateDefect) {
    return null; // Не показываем кнопку, если пользователь не может создавать дефекты
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="default" data-testid="button-create-defect">
          <Plus className="h-4 w-4 mr-2" />
          Создать дефект
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Создание нового дефекта</DialogTitle>
          <DialogDescription>
            Заполните информацию о дефекте для регистрации в системе
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Заголовок *</Label>
            <Input
              id="title"
              placeholder="Краткое описание дефекта"
              required
              data-testid="input-defect-title"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Описание *</Label>
            <Textarea
              id="description"
              placeholder="Детальное описание дефекта"
              rows={4}
              required
              data-testid="input-defect-description"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="priority">Приоритет *</Label>
              <Select required>
                <SelectTrigger data-testid="select-priority">
                  <SelectValue placeholder="Выберите приоритет" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="high">Высокий</SelectItem>
                  <SelectItem value="medium">Средний</SelectItem>
                  <SelectItem value="low">Низкий</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="project">Проект *</Label>
              <Select required>
                <SelectTrigger data-testid="select-project">
                  <SelectValue placeholder="Выберите проект" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="proj1">ЖК Северный</SelectItem>
                  <SelectItem value="proj2">БЦ Лотос</SelectItem>
                  <SelectItem value="proj3">ТЦ Галерея</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="assignee">Исполнитель</Label>
              <Select>
                <SelectTrigger data-testid="select-assignee">
                  <SelectValue placeholder="Выберите исполнителя" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="user1">Иванов И.И.</SelectItem>
                  <SelectItem value="user2">Петров П.П.</SelectItem>
                  <SelectItem value="user3">Сидоров С.С.</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="dueDate">Срок устранения</Label>
              <Input
                id="dueDate"
                type="date"
                data-testid="input-due-date"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">Локация</Label>
            <Input
              id="location"
              placeholder="Этаж 3, Секция А"
              data-testid="input-location"
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Отмена
            </Button>
            <Button type="submit" data-testid="button-submit-defect">Создать</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
