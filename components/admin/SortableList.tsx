"use client";

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
} from "@dnd-kit/core";
import { restrictToParentElement, restrictToVerticalAxis } from "@dnd-kit/modifiers";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { useId, type ReactNode } from "react";
import { Button } from "@/components/shadcn/button";
import { common, fill } from "@/messages/staff";
import { cn } from "cn";

/** Rows that can be dragged with a mouse, a finger or the keyboard. */
export function SortableList<T extends { id: string }>({
  items,
  name,
  onChange,
  children,
  className,
}: {
  items: T[];
  name: (item: T) => string;
  onChange: (items: T[]) => void;
  children: (item: T) => ReactNode;
  className?: string;
}) {
  const id = useId();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const at = (key: unknown) => items.findIndex((item) => item.id === key);
  const say = (message: string, key: unknown, over: unknown = key) =>
    fill(message, { name: name(items[at(key)]), position: at(over) + 1, count: items.length });
  const announcements: Announcements = {
    onDragStart: ({ active }) => say(common.dragPicked, active.id),
    onDragOver: ({ active, over }) => say(common.dragOver, active.id, over?.id),
    onDragEnd: ({ active, over }) => say(common.dragDropped, active.id, over?.id),
    onDragCancel: ({ active }) => say(common.dragCancelled, active.id),
  };
  function drop({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    onChange(arrayMove(items, at(active.id), at(over.id)));
  }
  return (
    <DndContext
      id={id}
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[restrictToVerticalAxis, restrictToParentElement]}
      accessibility={{ announcements, screenReaderInstructions: { draggable: common.dragHint } }}
      onDragEnd={drop}
    >
      <SortableContext items={items} strategy={verticalListSortingStrategy}>
        <ul className={cn("flex flex-col gap-2", className)}>
          {items.map((item) => (
            <Row key={item.id} id={item.id} name={name(item)}>
              {children(item)}
            </Row>
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}

function Row({ id, name, children }: { id: string; name: string; children: ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn("flex items-center gap-2 rounded-xl bg-card p-2 pr-3", isDragging && "relative z-10 bg-accent")}
    >
      <Button
        {...attributes}
        {...listeners}
        type="button"
        variant="ghost"
        size="icon-sm"
        className="cursor-grab touch-none text-muted-foreground"
        aria-label={fill(common.drag, { name })}
      >
        <GripVertical aria-hidden />
      </Button>
      {children}
    </li>
  );
}
