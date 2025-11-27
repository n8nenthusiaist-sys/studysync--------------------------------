export enum StudyStyle {
  QUIET = 'Тихо и фокусирано',
  COLLABORATIVE = 'Сътрудничество/Дискусия',
  VISUAL = 'Визуално/Бяла дъска',
  PRACTICE = 'Подготовка за изпит/Въпроси и отговори'
}

export interface User {
  id: string;
  name: string;
  email: string;
  major: string;
  avatar: string;
  courses: string[];
  preferredStyle: StudyStyle;
  joinedGroupIds: string[];
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: number;
}

export interface Resource {
  id: string;
  name: string;
  type: 'pdf' | 'link' | 'image' | 'doc';
  url: string;
  uploadedBy: string;
  date: string;
  summary?: string;
}

export interface GroupEvent {
  id: string;
  title: string;
  date: string;
  type: 'Exam' | 'Study Session' | 'Assignment' | 'Social';
  description?: string;
  createdBy: string;
}

export interface StudyGroup {
  id: string;
  title: string;
  course: string;
  description: string;
  members: number;
  maxMembers: number;
  style: StudyStyle;
  location: string;
  nextSession?: string;
  tags: string[];
}

export interface ChatState {
  [groupId: string]: Message[];
}

export interface ResourceState {
  [groupId: string]: Resource[];
}

export interface EventState {
  [groupId: string]: GroupEvent[];
}