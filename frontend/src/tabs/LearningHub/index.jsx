import { useState } from 'react';
import { useLearning } from '../../hooks/useLearning';
import TopicSidebar from '../../components/learning/TopicSidebar';
import KanbanBoard from '../../components/learning/KanbanBoard';
import TopicFormModal from '../../components/learning/TopicFormModal';
import TaskFormModal from '../../components/learning/TaskFormModal';

export default function LearningHub() {
  const {
    topics,
    tasks,
    loading,
    error,
    createTopic,
    updateTopic,
    deleteTopic,
    createTask,
    updateTask,
    deleteTask,
  } = useLearning();

  const [selectedTopicId, setSelectedTopicId] = useState(null);

  // Modal state — components wired in Task 5
  const [topicModal, setTopicModal] = useState({ open: false, topic: null });
  const [taskModal, setTaskModal] = useState({ open: false, task: null, prefillTopicId: null });

  const openTopicModal = (topic = null) => setTopicModal({ open: true, topic });
  const openTaskModal = (task = null, prefillTopicId = null) =>
    setTaskModal({ open: true, task, prefillTopicId });

  return (
    <section className="mx-auto max-w-7xl px-4 py-6">
      <header className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Learning Hub</h2>
      </header>

      {loading && (
        <p className="mt-4 text-sm text-slate-500">Loading learning data…</p>
      )}

      {error && (
        <p className="mt-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="mt-6 flex flex-col gap-6 md:flex-row">
        {/* Left pane — TopicSidebar */}
        <div className="w-full md:w-64 md:shrink-0">
          <TopicSidebar
            topics={topics}
            selectedTopicId={selectedTopicId}
            onSelect={setSelectedTopicId}
            onAddTopic={openTopicModal}
            onEditTopic={(topic) => openTopicModal(topic)}
            onDeleteTopic={async (id) => {
              await deleteTopic(id);
              if (selectedTopicId === id) setSelectedTopicId(null);
            }}
          />
        </div>

        {/* Right pane — KanbanBoard */}
        <div className="flex-1">
          <KanbanBoard
            tasks={tasks}
            selectedTopicId={selectedTopicId}
            onUpdateTask={updateTask}
            onAddTask={(topicId) => openTaskModal(null, topicId)}
            onEditTask={(task) => openTaskModal(task)}
            onDeleteTask={deleteTask}
          />
        </div>
      </div>

      <TopicFormModal
        open={topicModal.open}
        onClose={() => setTopicModal({ open: false, topic: null })}
        topic={topicModal.topic}
        onCreate={createTopic}
        onUpdate={updateTopic}
      />
      <TaskFormModal
        open={taskModal.open}
        onClose={() => setTaskModal({ open: false, task: null, prefillTopicId: null })}
        task={taskModal.task}
        topics={topics}
        prefillTopicId={taskModal.prefillTopicId}
        onCreate={createTask}
        onUpdate={updateTask}
      />
    </section>
  );
}
